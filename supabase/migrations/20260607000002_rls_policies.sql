-- Table-level privileges. Required because config.toml sets
-- auto_expose_new_tables = false: tables are NOT auto-granted to the Data API
-- roles, so each table needs an explicit GRANT. RLS policies below still
-- restrict which rows each role can touch — GRANT is the outer gate, RLS the inner.
grant select on
  public.categories, public.badges, public.regions,
  public.profiles, public.products, public.product_photos, public.producer_badges
  to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.products, public.product_photos to authenticated;
grant insert, delete on public.producer_badges to authenticated;
grant insert on public.inquiries to anon, authenticated;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_photos enable row level security;
alter table public.producer_badges enable row level security;
alter table public.categories enable row level security;
alter table public.badges enable row level security;
alter table public.regions enable row level security;
alter table public.inquiries enable row level security;

-- profiles
-- Public read is limited to producers who finished onboarding (phone and
-- region are public on purpose: phone is the WhatsApp contact channel, region
-- powers the proximity filter). The owner can always read their own row,
-- including mid-onboarding.
create policy "profiles_public_read"
  on public.profiles for select
  using (onboarding_completed = true or auth.uid() = id);

create policy "profiles_owner_insert"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_owner_update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- products
create policy "products_public_read"
  on public.products for select
  using (true);

create policy "products_owner_all"
  on public.products for all
  using (auth.uid() = producer_id)
  with check (auth.uid() = producer_id);

-- product_photos
create policy "product_photos_public_read"
  on public.product_photos for select
  using (true);

create policy "product_photos_owner_all"
  on public.product_photos for all
  using (
    exists (
      select 1 from public.products p
      where p.id = product_photos.product_id
        and p.producer_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_photos.product_id
        and p.producer_id = auth.uid()
    )
  );

-- producer_badges
-- Trust model: a producer may self-grant only badges that do NOT require
-- verification, and never as `verified`. Verified status and any badge with
-- requires_verification = true are granted exclusively by service_role
-- (which bypasses RLS), i.e. an admin/verification workflow.
create policy "producer_badges_public_read"
  on public.producer_badges for select
  using (true);

create policy "producer_badges_owner_insert"
  on public.producer_badges for insert
  with check (
    auth.uid() = producer_id
    and verified = false
    and exists (
      select 1 from public.badges b
      where b.id = badge_id
        and b.requires_verification = false
    )
  );

create policy "producer_badges_owner_delete"
  on public.producer_badges for delete
  using (auth.uid() = producer_id);

-- categories / badges / regions: read-only public
create policy "categories_public_read" on public.categories for select using (true);
create policy "badges_public_read" on public.badges for select using (true);
create policy "regions_public_read" on public.regions for select using (true);

-- inquiries: insert público anónimo, lectura solo service_role
create policy "inquiries_anon_insert"
  on public.inquiries for insert
  with check (true);
-- No select policy = no read access for anon/authenticated. Only service_role bypasses RLS.
