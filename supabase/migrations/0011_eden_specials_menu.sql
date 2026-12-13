-- Eden's Bite menu: "Our Specials" + "Extras" (from the official menu flyer).
--
-- * Adds two categories, Specials and Extras, and hides every other category
--   (hidden, not deleted: re-enable them any time in Admin > Categories).
-- * Adds the four specials and the extras as meals, with their option groups.
-- * Hides every other meal (again hidden, not deleted: switch back on in
--   Admin > Menu).
--
-- Safe to re-run: categories and meals that already exist (matched by slug)
-- are left exactly as the admin last saved them.
-- Everything here is editable afterwards from the admin dashboard.

-- 1. Categories -------------------------------------------------------------

insert into public.categories (name, slug, image_url, sort_order, is_active) values
  ('Specials', 'specials', '/categories/specials.jpg', 10, true),
  ('Extras', 'extras', '/categories/extras.jpg', 20, true)
on conflict (slug) do nothing;

update public.categories
set is_active = false
where slug not in ('specials', 'extras');

-- 2. Meals ------------------------------------------------------------------

do $$
declare
  -- The add-ons offered on every special (the "Extras" list on the flyer).
  -- Prices are in pesewas (GHS 5 = 500).
  v_extras jsonb := '[
    {"name": "Banku", "description": "One more soft banku ball.", "price": 500},
    {"name": "Salad", "description": "Fresh side salad.", "price": 500},
    {"name": "Kelewele", "description": "Spiced fried ripe plantain.", "price": 500},
    {"name": "Egg", "description": "One boiled egg.", "price": 500},
    {"name": "Sausage", "description": "Grilled sausage.", "price": 500},
    {"name": "Pear (avocado)", "description": "Fresh ripe avocado.", "price": 500},
    {"name": "Sobolo", "description": "Chilled hibiscus drink.", "price": 2000},
    {"name": "Sobolo (infused)", "description": "Our house-infused sobolo.", "price": 2500},
    {"name": "Tilapia (small)", "description": "An extra small whole tilapia.", "price": 5000},
    {"name": "Tilapia (large)", "description": "An extra large whole tilapia.", "price": 6000}
  ]'::jsonb;

  v_extras_group jsonb := jsonb_build_object(
    'name', 'Add extras',
    'description', 'Optional. Added to the same plate.',
    'required', false,
    'selection', 'multiple',
    'max', 10,
    'options', v_extras
  );

  v_sausage_or_egg jsonb := '{
    "name": "Sausage or egg",
    "description": "Choose one, included in the price.",
    "required": true,
    "selection": "single",
    "max": 1,
    "options": [
      {"name": "Sausage", "description": null, "price": 0},
      {"name": "Egg", "description": null, "price": 0}
    ]
  }'::jsonb;

  v_fish_note text := 'Contains fish and egg. Prepared in a kitchen that also handles other allergens; ask us if you have a food allergy.';

  v_menu jsonb;
  v_item jsonb;
  v_group jsonb;
  v_opt jsonb;
  v_group_index bigint;
  v_opt_index bigint;
  v_product_id uuid;
  v_group_id uuid;
  v_category_id uuid;
begin
  v_menu := jsonb_build_array(
    -- Specials ----------------------------------------------------------
    jsonb_build_object(
      'slug', 'edens-classic', 'category', 'specials', 'sort', 10, 'featured', true,
      'name', 'Eden''s Classic', 'price', 7000,
      'tagline', '2 banku and 1 tilapia.',
      'description', 'The plate that started it all: two soft, tangy balls of banku with a whole tilapia, topped with onions and peppers and served with fresh pepper sauce.',
      'image', '/menu/edens-classic.jpg',
      'alt', 'Eden''s Classic: whole tilapia with onions and peppers, two banku and pepper sauce',
      'serves', '1', 'prep', 25,
      'tags', jsonb_build_array('2 Banku', '1 Tilapia'),
      'allergen', v_fish_note,
      'groups', jsonb_build_array(v_extras_group)
    ),
    jsonb_build_object(
      'slug', 'royal-pack', 'category', 'specials', 'sort', 20, 'featured', false,
      'name', 'Royal Pack', 'price', 8000,
      'tagline', '2 banku, 1 tilapia, sausage or egg, kelewele.',
      'description', 'Our classic banku and tilapia, made royal with your choice of sausage or egg and a side of spiced kelewele.',
      'image', '/menu/royal-pack.jpg',
      'alt', 'Royal Pack: tilapia, two banku, sausage, kelewele and pepper sauce',
      'serves', '1', 'prep', 25,
      'tags', jsonb_build_array('2 Banku', '1 Tilapia', 'Sausage/Egg', 'Kelewele'),
      'allergen', v_fish_note,
      'groups', jsonb_build_array(v_sausage_or_egg, v_extras_group)
    ),
    jsonb_build_object(
      'slug', 'big-bite-combo', 'category', 'specials', 'sort', 30, 'featured', false,
      'name', 'Big Bite Combo', 'price', 10000,
      'tagline', '2 banku, large tilapia, sausage or egg, kelewele, pear.',
      'description', 'For a proper appetite: two banku with a large tilapia, your choice of sausage or egg, kelewele and fresh pear (avocado).',
      'image', '/menu/big-bite-combo.jpg',
      'alt', 'Big Bite Combo: large tilapia, two banku, sausages, kelewele and avocado',
      'serves', '1–2', 'prep', 30,
      'tags', jsonb_build_array('2 Banku', 'Large Tilapia', 'Sausage/Egg', 'Kelewele', 'Pear'),
      'allergen', v_fish_note,
      'groups', jsonb_build_array(v_sausage_or_egg, v_extras_group)
    ),
    jsonb_build_object(
      'slug', 'street-vibes', 'category', 'specials', 'sort', 40, 'featured', false,
      'name', 'Street Vibes', 'price', 20000,
      'tagline', '4 banku, 2 large tilapia, sausage, egg, kelewele, pear, sobolo.',
      'description', 'The full spread for sharing: four banku, two large tilapia, sausage, egg, kelewele, fresh pear (avocado) and a bottle of sobolo.',
      'image', '/menu/street-vibes.jpg',
      'alt', 'Street Vibes: tilapia, four banku, sausages, kelewele and avocado',
      'serves', '2–3', 'prep', 35,
      'tags', jsonb_build_array('4 Banku', '2 Large Tilapia', 'Sausage', 'Egg', 'Kelewele', 'Pear', 'Sobolo'),
      'allergen', v_fish_note,
      'groups', jsonb_build_array(v_extras_group)
    ),
    -- Extras (also orderable on their own) ------------------------------
    jsonb_build_object('slug', 'extra-banku', 'category', 'extras', 'sort', 110, 'name', 'Banku', 'price', 500,
      'tagline', 'One soft, tangy banku ball.', 'description', 'One soft, tangy ball of banku, made fresh.',
      'serves', '1', 'prep', 15, 'tags', jsonb_build_array('Extra')),
    jsonb_build_object('slug', 'extra-salad', 'category', 'extras', 'sort', 120, 'name', 'Salad', 'price', 500,
      'tagline', 'Fresh side salad.', 'description', 'A fresh side salad to go with your plate.',
      'serves', '1', 'prep', 10, 'tags', jsonb_build_array('Extra')),
    jsonb_build_object('slug', 'extra-kelewele', 'category', 'extras', 'sort', 130, 'name', 'Kelewele', 'price', 500,
      'tagline', 'Spiced fried ripe plantain.', 'description', 'Ripe plantain, spiced and fried until golden.',
      'serves', '1', 'prep', 15, 'tags', jsonb_build_array('Extra')),
    jsonb_build_object('slug', 'extra-egg', 'category', 'extras', 'sort', 140, 'name', 'Egg', 'price', 500,
      'tagline', 'One boiled egg.', 'description', 'One boiled egg.',
      'serves', '1', 'prep', 10, 'tags', jsonb_build_array('Extra'),
      'allergen', 'Contains egg.'),
    jsonb_build_object('slug', 'extra-sausage', 'category', 'extras', 'sort', 150, 'name', 'Sausage', 'price', 500,
      'tagline', 'Grilled sausage.', 'description', 'A grilled sausage on the side.',
      'serves', '1', 'prep', 10, 'tags', jsonb_build_array('Extra')),
    jsonb_build_object('slug', 'extra-pear', 'category', 'extras', 'sort', 160, 'name', 'Pear (avocado)', 'price', 500,
      'tagline', 'Fresh ripe avocado.', 'description', 'Fresh, ripe pear (avocado), sliced.',
      'serves', '1', 'prep', 5, 'tags', jsonb_build_array('Extra')),
    jsonb_build_object('slug', 'sobolo', 'category', 'extras', 'sort', 170, 'name', 'Sobolo', 'price', 2000,
      'tagline', 'Chilled hibiscus drink.', 'description', 'Our chilled sobolo, the classic Ghanaian hibiscus drink.',
      'serves', '1', 'prep', 5, 'tags', jsonb_build_array('Drink')),
    jsonb_build_object('slug', 'sobolo-infused', 'category', 'extras', 'sort', 180, 'name', 'Sobolo (infused)', 'price', 2500,
      'tagline', 'Our house-infused sobolo.', 'description', 'Our chilled sobolo with the house infusion.',
      'serves', '1', 'prep', 5, 'tags', jsonb_build_array('Drink')),
    jsonb_build_object('slug', 'tilapia-small', 'category', 'extras', 'sort', 190, 'name', 'Tilapia (small)', 'price', 5000,
      'tagline', 'A small whole tilapia.', 'description', 'A small whole tilapia, topped with onions and peppers.',
      'serves', '1', 'prep', 25, 'tags', jsonb_build_array('Extra'),
      'allergen', 'Contains fish.'),
    jsonb_build_object('slug', 'tilapia-large', 'category', 'extras', 'sort', 200, 'name', 'Tilapia (large)', 'price', 6000,
      'tagline', 'A large whole tilapia.', 'description', 'A large whole tilapia, topped with onions and peppers.',
      'serves', '1–2', 'prep', 25, 'tags', jsonb_build_array('Extra'),
      'allergen', 'Contains fish.')
  );

  for v_item in select value from jsonb_array_elements(v_menu)
  loop
    -- Never overwrite a meal the admin already has.
    if exists (select 1 from public.products where slug = v_item->>'slug') then
      continue;
    end if;

    select id into v_category_id from public.categories where slug = v_item->>'category';

    insert into public.products (
      name, slug, tagline, description, price_pesewas, image_url, image_alt,
      is_active, is_available, is_featured, sort_order, serves, prep_minutes,
      tags, allergen_note, category_id
    ) values (
      v_item->>'name',
      v_item->>'slug',
      v_item->>'tagline',
      v_item->>'description',
      (v_item->>'price')::int,
      v_item->>'image',
      v_item->>'alt',
      true,
      true,
      coalesce((v_item->>'featured')::boolean, false),
      (v_item->>'sort')::int,
      coalesce(v_item->>'serves', '1'),
      coalesce((v_item->>'prep')::int, 20),
      array(select jsonb_array_elements_text(coalesce(v_item->'tags', '[]'::jsonb))),
      v_item->>'allergen',
      v_category_id
    ) returning id into v_product_id;

    for v_group, v_group_index in
      select value, ordinality from jsonb_array_elements(coalesce(v_item->'groups', '[]'::jsonb)) with ordinality
    loop
      insert into public.product_option_groups (
        product_id, name, description, is_required, selection_type,
        min_selections, max_selections, sort_order
      ) values (
        v_product_id,
        v_group->>'name',
        v_group->>'description',
        (v_group->>'required')::boolean,
        v_group->>'selection',
        case when (v_group->>'required')::boolean then 1 else 0 end,
        (v_group->>'max')::int,
        v_group_index - 1
      ) returning id into v_group_id;

      for v_opt, v_opt_index in
        select value, ordinality from jsonb_array_elements(v_group->'options') with ordinality
      loop
        insert into public.product_options (
          group_id, name, description, price_pesewas, is_available, sort_order
        ) values (
          v_group_id,
          v_opt->>'name',
          nullif(v_opt->>'description', ''),
          (v_opt->>'price')::int,
          true,
          v_opt_index - 1
        );
      end loop;
    end loop;
  end loop;
end;
$$;

-- 3. Hide meals that are not on this menu ------------------------------------
-- (Hidden only. Old orders keep their history; switch any meal back on in
-- Admin > Menu.)

update public.products
set is_active = false
where slug not in (
  'edens-classic', 'royal-pack', 'big-bite-combo', 'street-vibes',
  'extra-banku', 'extra-salad', 'extra-kelewele', 'extra-egg', 'extra-sausage',
  'extra-pear', 'sobolo', 'sobolo-infused', 'tilapia-small', 'tilapia-large'
);
