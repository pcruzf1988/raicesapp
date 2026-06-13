-- Extensions
create extension if not exists "uuid-ossp";

-- regions
create table public.regions (
  id uuid primary key default uuid_generate_v4(),
  province text not null,
  locality text not null,
  unique (province, locality)
);

-- categories
create table public.categories (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name text not null,
  icon text not null,
  parent_id uuid references public.categories(id)
);

-- badges
create table public.badges (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name text not null,
  description text not null,
  icon_url text,
  color text not null,
  requires_verification boolean not null default false
);

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  bio text,
  photo_url text,
  cooperative text,
  region_id uuid references public.regions(id),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- producer_badges
create table public.producer_badges (
  producer_id uuid not null references public.profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete restrict,
  verified boolean not null default false,
  granted_at timestamptz not null default now(),
  primary key (producer_id, badge_id)
);

-- products
create table public.products (
  id uuid primary key default uuid_generate_v4(),
  producer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category_id uuid not null references public.categories(id),
  price numeric(12,2),
  unit text not null,
  stock_quantity int not null default 0,
  is_seasonal boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_producer_id_idx on public.products(producer_id);
create index products_category_id_idx on public.products(category_id);
create index products_created_at_idx on public.products(created_at desc);

-- product_photos
create table public.product_photos (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  display_order int not null default 0
);

create index product_photos_product_id_idx on public.product_photos(product_id);

-- inquiries (analytics-only, no PII). Bounds guard against spoofed/oversized
-- anonymous inserts since this table allows public INSERT (see RLS).
create table public.inquiries (
  id uuid primary key default uuid_generate_v4(),
  producer_id uuid not null references public.profiles(id) on delete cascade,
  items_count int not null check (items_count between 1 and 100),
  total_amount numeric(12,2) check (total_amount is null or (total_amount >= 0 and total_amount <= 10000000)),
  buyer_locality text check (buyer_locality is null or char_length(buyer_locality) <= 80),
  buyer_province text check (buyer_province is null or char_length(buyer_province) <= 80),
  device_type text check (device_type is null or char_length(device_type) <= 40),
  referrer text check (referrer is null or char_length(referrer) <= 512),
  created_at timestamptz not null default now()
);

create index inquiries_producer_id_idx on public.inquiries(producer_id);
create index inquiries_created_at_idx on public.inquiries(created_at desc);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();
