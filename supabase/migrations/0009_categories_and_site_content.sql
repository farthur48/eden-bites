-- Admin-managed menu categories and editable website content (additive, safe to re-run)

-- 1. Categories -------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  slug text not null unique,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

alter table public.categories enable row level security;

drop policy if exists "Anyone can view active categories" on public.categories;
create policy "Anyone can view active categories"
  on public.categories for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can view all categories" on public.categories;
create policy "Admins can view all categories"
  on public.categories for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories for delete to authenticated
  using (public.is_admin());

-- Seed the four categories the site launched with (skipped if they exist).
insert into public.categories (name, slug, image_url, sort_order) values
  ('Rice', 'rice', '/categories/rice.jpg', 10),
  ('Local Meals', 'local-meals', '/categories/local-meals.jpg', 20),
  ('Chicken', 'chicken', '/categories/chicken.jpg', 30),
  ('Sides', 'sides', '/categories/sides.jpg', 40)
on conflict (slug) do nothing;

-- 2. Product -> category ----------------------------------------------------

alter table public.products
  add column if not exists category_id uuid references public.categories (id) on delete set null;

create index if not exists products_category_id_idx on public.products (category_id);

-- Assign existing meals using the same keyword rules the site used before,
-- only where no category has been chosen yet. Admins can change these later.
update public.products p
set category_id = c.id
from public.categories c
where p.category_id is null
  and c.slug = case
    when lower(p.name) ~ '(chicken|wing)' then 'chicken'
    when lower(p.name) ~ '(banku|fufu|kenkey|tilapia|acheke|atti|waakye)' then 'local-meals'
    when lower(p.name) ~ '(rice|jollof)' then 'rice'
    when lower(p.name) ~ '(plantain|fries|salad|side)' then 'sides'
    else null
  end;

-- 3. Website content --------------------------------------------------------
-- One JSON document of storefront text and images edited from Admin > Website.
-- Missing keys fall back to the defaults in src/lib/site-content.ts.

alter table public.store_settings
  add column if not exists site_content jsonb not null default '{}'::jsonb;
