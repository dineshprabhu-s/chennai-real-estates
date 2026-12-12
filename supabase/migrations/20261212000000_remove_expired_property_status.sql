-- The 'expired' availability status was never assigned automatically and had
-- no behaviour that 'unavailable' does not already provide. Recreate the enum
-- because PostgreSQL cannot drop a single enum value in place.
--
-- Existing rows are mapped to 'unavailable' before the swap so the type change
-- cannot fail on legacy data. The public-read policy and the two partial public
-- indexes reference the enum in their expressions Postgres blocks the column
-- swap while they depend on it, so they are dropped and recreated with their
-- original definitions around the swap. property_status is otherwise only used
-- by public.properties.status; the guarded deal RPC resolves the type by name at
-- execution time.
--
-- The statements run in one explicit transaction so a mid-way failure cannot
-- leave the policy or either index missing.

begin;

drop policy if exists properties_public_read on public.properties;
drop index if exists properties_public_browse_idx;
drop index if exists properties_public_featured_idx;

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

create index properties_public_browse_idx
  on public.properties (listing_type, price)
  where status = any (array['available', 'under-offer']::public.property_status[]);

create index properties_public_featured_idx
  on public.properties (is_featured)
  where is_featured and status = any (array['available', 'under-offer']::public.property_status[]);

create policy properties_public_read on public.properties
  for select to anon
  using (status = any (array['available', 'under-offer']::public.property_status[]));

commit;
