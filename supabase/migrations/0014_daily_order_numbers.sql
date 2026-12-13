-- Daily order numbers: EB-YYYYMMDD-001, EB-YYYYMMDD-002, … (restarting each day, Accra time).
--
-- The order number is what customers, the kitchen, SMS and emails show.
-- `reference` stays a long random code: it is the private link to the public
-- order page (/order/<reference>), so it must not be guessable.

create table if not exists public.order_number_counters (
  day date primary key,
  last_value integer not null
);

-- Only the trigger below (security definer) touches this table.
alter table public.order_number_counters enable row level security;
revoke all on public.order_number_counters from anon, authenticated;

create or replace function public.assign_daily_order_number()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day date := (now() at time zone 'Africa/Accra')::date;
  v_n integer;
begin
  -- Order creation fills order_number with the reference; replace that (or an
  -- empty value) with the next number for the day. A deliberate value is kept.
  if new.order_number is not null and new.order_number <> '' and new.order_number <> new.reference then
    return new;
  end if;

  insert into public.order_number_counters (day, last_value)
  values (v_day, 1)
  on conflict (day) do update set last_value = public.order_number_counters.last_value + 1
  returning last_value into v_n;

  new.order_number := 'EB-' || to_char(v_day, 'YYYYMMDD') || '-'
    || case when v_n < 1000 then lpad(v_n::text, 3, '0') else v_n::text end;
  return new;
end;
$$;

revoke all on function public.assign_daily_order_number() from public, anon, authenticated;

drop trigger if exists orders_assign_daily_order_number on public.orders;
create trigger orders_assign_daily_order_number
  before insert on public.orders
  for each row
  execute function public.assign_daily_order_number();
