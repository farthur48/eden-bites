-- Split the Extras category: sides and drinks get their own categories.
--
--   Specials  (unchanged)
--   Sides     Kelewele, Salad, Pear (avocado)
--   Drinks    Sobolo, Sobolo (infused)
--   Extras    Banku, Egg, Sausage, Tilapia (small), Tilapia (large)
--
-- "Sides" already exists (hidden) from migration 0009, so it is switched back
-- on and given a new picture instead of being created twice.
-- Safe to re-run. Everything here can be changed later in Admin > Categories
-- and Admin > Menu.

-- 1. Categories -------------------------------------------------------------

insert into public.categories (name, slug, image_url, sort_order, is_active) values
  ('Sides', 'sides', '/categories/sides-kelewele.jpg', 20, true),
  ('Drinks', 'drinks', '/categories/drinks.svg', 30, true)
on conflict (slug) do update set
  name = excluded.name,
  sort_order = excluded.sort_order,
  is_active = true,
  -- Replace the old launch picture (a banana), but keep any picture an admin uploaded.
  image_url = case
    when public.categories.image_url is null
      or public.categories.image_url = '/categories/sides.jpg'
    then excluded.image_url
    else public.categories.image_url
  end;

-- Extras moves to the end of the row.
update public.categories set sort_order = 40 where slug = 'extras';

-- 2. Move the meals ---------------------------------------------------------

update public.products
set category_id = (select id from public.categories where slug = 'sides')
where slug in ('extra-kelewele', 'extra-salad', 'extra-pear');

update public.products
set category_id = (select id from public.categories where slug = 'drinks')
where slug in ('sobolo', 'sobolo-infused');
