-- Snapchat contact link, edited in Admin > Settings next to Instagram.
-- Stores a username (e.g. @simone_ewura197) or a full snapchat.com link.
-- Additive and safe to re-run.

alter table public.store_settings
  add column if not exists snapchat_url text;

