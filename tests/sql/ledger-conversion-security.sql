-- Run only against a disposable database with all migrations and seed applied.
-- ROLLBACK does not restore sequence values.
begin;
select pg_catalog.set_config('request.jwt.claims', '{"app_metadata":{"role":"broker"}}', true);
set local role authenticated;

insert into public.leads (id, name, phone, message, property_id, is_demo)
values ('LEDGER-SECURITY-TEST', 'Test', '9999999991', 'Test', 'MAD-0001', false);

do $$
begin
  begin
    update public.leads set status = 'converted' where id = 'LEDGER-SECURITY-TEST';
    raise exception 'Direct conversion unexpectedly succeeded';
  exception when sqlstate 'P1003' then null;
  end;
  begin
    insert into public.leads (id, name, phone, message, is_demo, status)
    values ('LEDGER-DIRECT-TEST', 'Test', '9999999992', 'Test', false, 'converted');
    raise exception 'Direct converted insert unexpectedly succeeded';
  exception when sqlstate 'P1003' then null;
  end;
end $$;

select public.record_closed_deal('LEDGER-SECURITY-TEST', '100', '10', '5', current_date, '', '');

do $$
begin
  if not exists (
    select 1 from public.leads l join public.deals d on d.lead_id = l.id
    where l.id = 'LEDGER-SECURITY-TEST' and l.status = 'converted'
      and d.payment_status = 'partially-paid'
  ) then raise exception 'Authorized conversion failed'; end if;
  begin
    update public.leads set status = 'contacted' where id = 'LEDGER-SECURITY-TEST';
    raise exception 'Reopening a recorded deal unexpectedly succeeded';
  exception when sqlstate 'P1001' then null;
  end;
end $$;
rollback;
