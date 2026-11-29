-- Fresh-database ledger. This is incompatible with the earlier staging ledger.
create type public.deal_payment_status as enum ('paid', 'partially-paid', 'pending');

create table public.deals (
  id text primary key default public.format_generated_id('DEAL-', nextval('public.property_id_seq')),
  lead_id text not null unique references public.leads(id) on delete restrict,
  customer_id text references public.customers(id) on delete set null,
  property_id text not null references public.properties(id) on delete restrict,
  deal_value numeric(14,2) not null check (deal_value > 0),
  brokerage_due numeric(14,2) not null check (brokerage_due >= 0),
  brokerage_received numeric(14,2) not null default 0 check (brokerage_received >= 0),
  payment_status public.deal_payment_status not null default 'pending',
  closing_date date not null default current_date,
  receipt_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (brokerage_received <= brokerage_due),
  check (payment_status = case when brokerage_received = brokerage_due then 'paid'::public.deal_payment_status when brokerage_received > 0 then 'partially-paid'::public.deal_payment_status else 'pending'::public.deal_payment_status end)
);
create index deals_closing_date_idx on public.deals (closing_date);
create index deals_payment_status_idx on public.deals (payment_status);
create trigger deals_set_updated_at before update on public.deals for each row execute function public.set_updated_at();
alter table public.deals enable row level security;
create policy deals_broker_all on public.deals for all to authenticated using (public.is_broker()) with check (public.is_broker());
revoke all on public.deals from public, anon, authenticated;
grant select on public.deals to authenticated;

-- Require a deal for new live conversions while preserving seeded demo and
-- pre-existing converted leads. The conversion RPC inserts the deal first.
create function public.guard_closed_deal_lead_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'converted' and not new.is_demo then
      raise exception 'Record a deal to convert the lead' using errcode = 'P1003';
    end if;
    return new;
  end if;
  if new.status = 'converted'
    and (old.status <> 'converted' or (old.is_demo and not new.is_demo))
    and not exists (select 1 from public.deals where lead_id = new.id) then
    raise exception 'Record a deal to convert the lead' using errcode = 'P1003';
  end if;
  if (old.status = 'converted' and new.status <> 'converted'
      or old.property_id is distinct from new.property_id)
    and exists (select 1 from public.deals where lead_id = old.id) then
    raise exception 'A lead with a recorded deal cannot be reopened or reassigned' using errcode = 'P1001';
  end if;
  return new;
end $$;
revoke all on function public.guard_closed_deal_lead_status() from public, anon, authenticated;
create trigger leads_guard_closed_deal_status before insert or update of status, property_id, is_demo on public.leads
  for each row execute function public.guard_closed_deal_lead_status();

-- One RPC is one transaction: locks serialize concurrent conversions.
create function public.record_closed_deal(p_lead_id text, p_deal_value text, p_due text, p_received text, p_date date, p_receipt text, p_notes text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_lead public.leads%rowtype;
  v_property public.properties%rowtype;
  v_deal numeric; v_due numeric; v_received numeric; v_id text;
  v_status public.deal_payment_status;
begin
  if not public.is_broker() then raise exception 'Forbidden' using errcode = '42501'; end if;
  if p_deal_value is null or p_due is null or p_received is null or p_date is null
    or p_deal_value !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$'
    or p_due !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$'
    or p_received !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$'
    or length(coalesce(p_receipt, '')) > 200 or length(coalesce(p_notes, '')) > 2000 then
    raise exception 'Invalid deal details' using errcode = '22023';
  end if;
  v_deal := p_deal_value::numeric; v_due := p_due::numeric; v_received := p_received::numeric;
  if v_deal <= 0 or v_received > v_due then raise exception 'Invalid deal amounts' using errcode = '22023'; end if;
  select * into v_lead from public.leads where id = p_lead_id for update;
  if not found or v_lead.is_demo or v_lead.property_id is null then raise exception 'Lead unavailable' using errcode = '22023'; end if;
  if exists (select 1 from public.deals where lead_id = v_lead.id) then raise exception 'Deal already exists' using errcode = '23505'; end if;
  select * into v_property from public.properties where id = v_lead.property_id for update;
  if not found then raise exception 'Property unavailable' using errcode = '22023'; end if;
  if v_property.listing_type = 'sale' and v_property.status = 'sold' then
    raise exception 'Sale property is already sold' using errcode = 'P1002';
  end if;
  v_status := case when v_received = v_due then 'paid'::public.deal_payment_status when v_received > 0 then 'partially-paid'::public.deal_payment_status else 'pending'::public.deal_payment_status end;
  insert into public.deals (lead_id, customer_id, property_id, deal_value, brokerage_due, brokerage_received, payment_status, closing_date, receipt_number, notes)
    values (v_lead.id, v_lead.customer_id, v_property.id, v_deal, v_due, v_received, v_status, p_date, nullif(btrim(p_receipt), ''), nullif(btrim(p_notes), '')) returning id into v_id;
  update public.leads set status = 'converted' where id = v_lead.id;
  update public.properties set status = case when v_property.listing_type = 'sale' then 'sold'::public.property_status else 'unavailable'::public.property_status end where id = v_property.id;
  insert into public.lead_activities (id, lead_id, occurred_at, label, detail)
    values (gen_random_uuid()::text, v_lead.id, now(), 'Deal closed', 'Deal value: ₹' || v_deal || '; brokerage due: ₹' || v_due || '; received: ₹' || v_received || '.');
  return v_id;
end $$;
revoke all on function public.record_closed_deal(text,text,text,text,date,text,text) from public, anon;
grant execute on function public.record_closed_deal(text,text,text,text,date,text,text) to authenticated;

create function public.get_broker_deal_stats()
returns table(total_deals bigint, lifetime_received text, month_received text, pending_brokerage text, pending_deals bigint)
language sql stable security invoker set search_path = '' as $$
  select count(*), coalesce(sum(brokerage_received), 0)::text,
    coalesce(sum(brokerage_received) filter (where closing_date >= date_trunc('month', now() at time zone 'Asia/Kolkata')::date and closing_date < (date_trunc('month', now() at time zone 'Asia/Kolkata') + interval '1 month')::date), 0)::text,
    coalesce(sum(brokerage_due - brokerage_received), 0)::text,
    count(*) filter (where brokerage_due > brokerage_received)
  from public.deals where public.is_broker();
$$;
revoke all on function public.get_broker_deal_stats() from public, anon;
grant execute on function public.get_broker_deal_stats() to authenticated;
