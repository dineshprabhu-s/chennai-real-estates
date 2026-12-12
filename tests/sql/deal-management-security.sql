-- Run only against a disposable database with all migrations and seed applied.
-- ROLLBACK does not restore sequence values.
begin;
select pg_catalog.set_config('request.jwt.claims', '{"app_metadata":{"role":"broker"}}', true);
set local role authenticated;

insert into public.leads (id, name, phone, message, property_id, is_demo)
values ('DEAL-MGMT-TEST', 'Test', '9999999993', 'Test', 'MAD-0001', false);

select public.record_closed_deal('DEAL-MGMT-TEST', '1000000', '100000', '0', current_date, '', '');

do $$
declare
  v_id text;
begin
  select id into v_id from public.deals where lead_id = 'DEAL-MGMT-TEST';

  begin
    update public.deals set brokerage_received = 1 where id = v_id;
    raise exception 'Direct deal update unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;

  begin
    perform public.update_closed_deal(v_id, '1000000', '100000', '100001', current_date, '', '');
    raise exception 'Over-receipt update unexpectedly succeeded';
  exception when sqlstate '22023' then null;
  end;

  perform public.update_closed_deal(v_id, '1000000', '100000', '100000', current_date, 'RCPT-1', 'Updated');

  if not exists (
    select 1 from public.deals
    where id = v_id
      and payment_status = 'paid'
      and brokerage_received = 100000
      and receipt_number = 'RCPT-1'
      and notes = 'Updated'
  ) then
    raise exception 'Valid update did not save the ledger or derive paid status';
  end if;

  if not exists (
    select 1 from public.lead_activities
    where lead_id = 'DEAL-MGMT-TEST' and label = 'Deal updated'
  ) then
    raise exception 'Deal update activity was not recorded';
  end if;
end $$;

rollback;
