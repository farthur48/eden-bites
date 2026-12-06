-- Add-on quantities (e.g. "2x Extra tilapia").
--
-- Each option stored in order_items.options may now carry a "quantity"
-- (1-5, validated and priced server-side before this function is called).
-- This records that quantity and the matching line total in
-- order_item_extras instead of always writing 1. Options without a
-- quantity (older orders) are treated as 1, so this is backwards compatible.
--
-- Only the function body changes; no tables or columns are altered.

create or replace function public.create_order_atomic(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store_open boolean;
  v_idempotency text := nullif(trim(payload->>'idempotency_key'), '');
  v_existing jsonb;
  v_order_id uuid;
  v_reference text := payload->>'reference';
  v_fulfilment text := payload->>'fulfilment_method';
  v_payment_method text := payload->>'payment_method';
  v_subtotal int := (payload->>'subtotal_pesewas')::int;
  v_discount int := greatest(0, coalesce((payload->>'discount_pesewas')::int, 0));
  v_promo_code text := nullif(trim(payload->>'promo_code'), '');
  v_delivery_fee_status text := payload->>'delivery_fee_status';
  v_delivery_fee int := coalesce((payload->>'delivery_fee_pesewas')::int, 0);
  v_total int := (payload->>'total_pesewas')::int;
  v_item jsonb;
  v_item_id uuid;
  v_opt jsonb;
begin
  if v_idempotency is not null then
    select to_jsonb(o) into v_existing from public.orders o where o.idempotency_key = v_idempotency;
    if v_existing is not null then
      return jsonb_build_object('ok', true, 'duplicate', true, 'order', v_existing);
    end if;
  end if;

  select coalesce(is_open, false) into v_store_open from public.store_settings where id = 'main' for update;
  if not coalesce(v_store_open, false) then
    raise exception 'STORE_CLOSED';
  end if;

  insert into public.orders (
    reference, order_number, customer_name, customer_phone, customer_email,
    fulfilment_method, delivery_address, delivery_area, delivery_directions, notes,
    status, payment_method, payment_status, subtotal_pesewas, discount_pesewas, promo_code,
    delivery_fee_pesewas, delivery_fee_status, total_pesewas, idempotency_key
  ) values (
    v_reference, v_reference, payload->>'customer_name', payload->>'customer_phone', nullif(payload->>'customer_email',''),
    v_fulfilment, nullif(payload->>'delivery_address',''), nullif(payload->>'delivery_area',''), nullif(payload->>'delivery_directions',''), nullif(payload->>'notes',''),
    'new', v_payment_method, 'pending', v_subtotal, v_discount, v_promo_code,
    v_delivery_fee, v_delivery_fee_status, v_total, v_idempotency
  ) returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(payload->'items')
  loop
    insert into public.order_items (
      order_id, product_id, product_name, unit_price_pesewas, quantity, line_total_pesewas, options, special_instructions
    ) values (
      v_order_id,
      nullif(v_item->>'product_id','')::uuid,
      v_item->>'product_name',
      (v_item->>'unit_price_pesewas')::int,
      (v_item->>'quantity')::int,
      (v_item->>'line_total_pesewas')::int,
      coalesce(v_item->'options', '[]'::jsonb),
      nullif(v_item->>'special_instructions','')
    ) returning id into v_item_id;

    for v_opt in select * from jsonb_array_elements(coalesce(v_item->'options','[]'::jsonb))
    loop
      insert into public.order_item_extras (
        order_item_id, extra_id, extra_name, unit_price_pesewas, quantity, line_total_pesewas
      ) values (
        v_item_id,
        nullif(v_opt->>'optionId','')::uuid,
        coalesce(v_opt->>'optionName','Extra'),
        greatest(0, coalesce((v_opt->>'pricePesewas')::int,0)),
        least(5, greatest(1, coalesce((v_opt->>'quantity')::int, 1))),
        greatest(0, coalesce((v_opt->>'pricePesewas')::int,0))
          * least(5, greatest(1, coalesce((v_opt->>'quantity')::int, 1)))
      );
    end loop;
  end loop;

  return jsonb_build_object('ok', true, 'duplicate', false, 'order', (select to_jsonb(o) from public.orders o where o.id = v_order_id));
exception
  when unique_violation then
    if v_idempotency is not null then
      select to_jsonb(o) into v_existing from public.orders o where o.idempotency_key = v_idempotency;
      if v_existing is not null then
        return jsonb_build_object('ok', true, 'duplicate', true, 'order', v_existing);
      end if;
    end if;
    raise;
end;
$$;

revoke all on function public.create_order_atomic(jsonb) from public;
grant execute on function public.create_order_atomic(jsonb) to service_role;
