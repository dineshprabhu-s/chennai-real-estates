-- The 'expired' availability status was never assigned automatically and had
-- no behaviour that 'unavailable' does not already provide. Recreate the enum
-- because PostgreSQL cannot drop a single enum value in place.
--
-- Existing rows are mapped to 'unavailable' before the swap so the type change
-- cannot fail on legacy data. property_status is only used by
-- public.properties.status; the guarded deal RPC resolves the type by name at
-- execution time.

update public.properties
set status = 'unavailable'
where status = 'expired';

alter table public.properties alter column status drop default;
alter type public.property_status rename to property_status_old;

create type public.property_status as enum (
  'available',
  'under-offer',
  'sold',
  'draft',
  'unavailable'
);

alter table public.properties
  alter column status type public.property_status
  using status::text::public.property_status;

alter table public.properties alter column status set default 'draft';

drop type public.property_status_old;
