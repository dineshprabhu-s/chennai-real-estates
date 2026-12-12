-- Dedicated deal management: edit the closed deal ledger without changing the
-- linked lead or property. Direct deal writes stay revoked; this RPC is the
-- only update path and re-derives payment_status from the amounts.
create index deals_deal_value_idx on public.deals (deal_value desc);
create index deals_brokerage_received_idx on public.deals (brokerage_received desc);

create function public.update_closed_deal(
  p_deal_id text,
  p_deal_value text,
  p_due text,
  p_received text,
  p_date date,
  p_receipt text,
  p_notes text
)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_deal public.deals%rowtype;
  v_value numeric; v_due numeric; v_received numeric;
  v_status public.deal_payment_status;
begin
  if not public.is_broker() then raise exception 'Forbidden' using errcode = '42501'; end if;
  if p_deal_id is null or p_deal_id !~ '^DEAL-[0-9]+$' or length(p_deal_id) > 64
    or p_deal_value is null or p_due is null or p_received is null or p_date is null
    or p_deal_value !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$'
    or p_due !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$'
    or p_received !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$'
    or length(coalesce(p_receipt, '')) > 200 or length(coalesce(p_notes, '')) > 2000 then
    raise exception 'Invalid deal details' using errcode = '22023';
  end if;

  v_value := p_deal_value::numeric; v_due := p_due::numeric; v_received := p_received::numeric;
  if v_value <= 0 or v_received > v_due then
    raise exception 'Invalid deal amounts' using errcode = '22023';
  end if;

  select * into v_deal from public.deals where id = p_deal_id for update;
  if not found then raise exception 'Deal unavailable' using errcode = '22023'; end if;

  v_status := case
    when v_received = v_due then 'paid'::public.deal_payment_status
    when v_received > 0 then 'partially-paid'::public.deal_payment_status
    else 'pending'::public.deal_payment_status
  end;

  update public.deals set
    deal_value = v_value,
    brokerage_due = v_due,
    brokerage_received = v_received,
    payment_status = v_status,
    closing_date = p_date,
    receipt_number = nullif(btrim(p_receipt), ''),
    notes = nullif(btrim(p_notes), '')
  where id = v_deal.id;

  insert into public.lead_activities (id, lead_id, occurred_at, label, detail)
    values (
      gen_random_uuid()::text,
      v_deal.lead_id,
      now(),
      'Deal updated',
      'Deal value: ₹' || v_value || '; brokerage due: ₹' || v_due || '; received: ₹' || v_received || '; payment: ' || v_status::text || '.'
    );

  return v_deal.id;
end $$;
revoke all on function public.update_closed_deal(text,text,text,text,date,text,text) from public, anon;
grant execute on function public.update_closed_deal(text,text,text,text,date,text,text) to authenticated;
