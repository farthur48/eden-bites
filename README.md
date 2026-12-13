# Eden Bites � Ordering & Admin

Production-ready storefront, checkout and admin dashboard for the Eden Bites
food ordering platform.
Tagline: **Life in every bite.**

## Stack

- Next.js 16 (App Router) with React 19
- TypeScript 5.9
- Tailwind CSS 4
- Supabase (PostgreSQL, Auth, Storage)
- Netlify deployment via `@netlify/plugin-nextjs`

## Getting started

`ash
npm install
copy .env.example .env.local
npm run dev
`

Open http://localhost:3000.

### Environment variables

| Variable | Exposure | Purpose |
| --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Public | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Public | Supabase anon/publishable key |
| SUPABASE_SERVICE_ROLE_KEY | Server only | Privileged server operations. Never expose to the browser. |
| ADMIN_EMAILS | Server only | Comma-separated allowlist of admin account emails |
| NEXT_PUBLIC_SITE_URL | Public | Canonical site URL used in metadata |
| NEXT_PUBLIC_STORE_OPEN | Public | Fallback open/closed state when settings are unavailable |
| NEXT_PUBLIC_STORE_NOTE | Public | Fallback closed message |
| NEXT_PUBLIC_CONTACT_* | Public | Fallback contact details when settings are unavailable (PHONE, SMS, EMAIL, ADDRESS, INSTAGRAM) |
| SMS_PROVIDER | Server only | SMS provider identifier (`sasusync`) |
| SASUSYNC_API_KEY | Server only | SasuSync API key used in `X-API-Key` header |
| SASUSYNC_BASE_URL | Server only | SasuSync base URL (default `https://sms.sasusync.com`) |
| SMS_SENDER_ID | Server only | Approved SasuSync sender ID (default EdenBites, max 11 chars) |
| SMS_BUSINESS_TO | Server only | Kitchen/owner recipient number (international digits, e.g. 233500818829) |
| SMS_NOTIFICATIONS_ENABLED | Server only | Set `true` to enable automated SasuSync SMS delivery attempts |
| EMAIL_NOTIFICATIONS_ENABLED | Server only | Set `true` to enable automated email delivery attempts |
| SMTP_HOST / SMTP_PORT / SMTP_SECURE | Server only | Mail server (defaults: `mail.privateemail.com`, `465`, `true`) |
| SMTP_USER / SMTP_PASSWORD | Server only | Business mailbox login (e.g. `hello@edenbitesgh.com`); mark only the password as secret |
| EMAIL_FROM / EMAIL_BUSINESS_TO | Server only | Email sender and admin recipient addresses |
| NOTIFICATION_RETRY_SECRET | Server only | Optional secret for protected notification retry endpoint |

Business details, contact links, logo, pickup instructions and notification
preferences are managed from **Admin ? Settings** after the migrations run.

### Supabase setup

1. Create a Supabase project.
2. Run migrations in order in the Supabase SQL editor:
   - supabase/migrations/0001_foundation.sql
   - supabase/migrations/0002_ordering_and_admin.sql
   - supabase/migrations/0003_phase3_backend.sql
   - supabase/migrations/0004_phase4_admin.sql
   - supabase/migrations/0005_notifications.sql
   - supabase/migrations/0006_sms_notifications.sql (SMS notification channels)
   - supabase/migrations/0007_notifications_sms_gmail_out_for_delivery.sql (`out_for_delivery` status + email/SMS notification channels)
   - supabase/migrations/0008_promo_and_discounts.sql (promo codes and discounts)
   - supabase/migrations/0009_categories_and_site_content.sql (admin-managed categories and website text: **Admin > Categories** and **Admin > Website**)
   - supabase/migrations/0010_option_quantities.sql (records add-on quantities such as "2× Extra tilapia")
3. Create the owner account in **Authentication ? Users**.
4. Add that email to ADMIN_EMAILS.
5. Promote the account to a database admin:

`sql
update public.profiles
set is_admin = true
where id = (
  select id from auth.users where email = 'owner@example.com'
);
`

The application allowlist (ADMIN_EMAILS) gates dashboard access. The
profiles.is_admin flag gates database writes and privileged reads through
Row Level Security. Both should be configured for the owner account.

Orders are created server-side with the service-role client, so pricing and
options are always validated against the current menu. Customers are never
shown real-time tracking. The confirmation page reflects the order at page load.

### Netlify deployment

1. Connect the repository to Netlify.
2. Build command 
pm run build, publish directory .next (configured in 
etlify.toml).
3. Add every environment variable in the Netlify dashboard and set NEXT_PUBLIC_SITE_URL to the production URL.
4. Add Supabase Auth redirect URLs for the production domain.
5. Deploy. The deployment health check is available at /api/health.

Node.js 22 is pinned for Netlify in 
etlify.toml and .nvmrc.

## Scripts

| Command | Purpose |
| --- | --- |
| 
pm run dev | Start the development server |
| 
pm run build | Production build |
| 
pm start | Run the production build |
| 
pm run lint | ESLint |
| 
pm run typecheck | TypeScript check |

## Order lifecycle

Only these statuses are used: `new`, `preparing`, `out_for_delivery`, `completed`, `cancelled`.

- New orders are created as `new` with a server-generated `EB-YYYYMMDD-XXXXXXXXXXXX` reference.
- Delivery orders start with `delivery_fee_status = 'pending'` and a subtotal-only total. Pickup orders use `not_required`.
- Admins confirm the fee from the order page, which updates the final total, or reset it to pending.
- Admins can progress orders through preparing/out-for-delivery/completed as applicable; delivery orders require a confirmed fee before completion.
- Payment status is tracked separately (pending by default) and must be updated explicitly by admin when collected; completion no longer auto-marks orders as paid.

## Security notes

- Service role key is server-only (lib/supabase/admin.ts).
- Admin access is enforced in the request proxy, protected dashboard layout, and login action.
- Orders have no public insert policy. Checkout validates every line, option and quantity server-side and recalculates pricing from the current menu.
- Prices are stored as integer pesewas, never floating point.
- Order confirmations are accessible by reference link (capability URL) and are 
oindex; keep links private.
- /api/health returns only health status (no service/config details).

## Notifications

### Events & channels
- Automated notifications are enqueued for: **order placed**, **order out for delivery**, **order delivered/completed**.
- Channels: in-app dashboard tracking/alerting (`dashboard`), business SMS, customer SMS, business email, customer email (delivery depends on config/recipient availability).
- On order creation and qualifying admin status changes, records are enqueued in `public.order_notifications` and dispatch is attempted without blocking order save/status update.

### In-app (admin/customer)
- Admin: live-updating new-order indicator/toast with Supabase Realtime (INSERT on `orders`) and polling fallback; duplicate in-session notices suppressed.
- Customer: confirmation/reference page shows current order status (reflects status at page load; refresh to see updates).

### Email (SMTP)
- Server-side email via Nodemailer over SMTP (`src/lib/notifications/service.ts`, `SMTP_USER`/`SMTP_PASSWORD`).
- Sends from the business mailbox (`hello@edenbitesgh.com`, Namecheap Private Email); requires `SMTP_PASSWORD` and `EMAIL_NOTIFICATIONS_ENABLED=true`.

### SMS (SasuSync)
- SMS integration uses **SasuSync** (`SASUSYNC_API_KEY`, `X-API-Key` auth) via `POST /api/v1/send`.
- `SMS_SENDER_ID` must be an approved SasuSync sender ID. With SMS disabled/misconfigured, SMS notifications are skipped/tracked and orders/status updates still succeed.

### Reliability & security
- Orders/status updates save independently of notification delivery; failures do not create duplicate orders or block transitions.
- Delivery state tracked (`pending/processing/sent/failed/skipped`) with retries/backoff and duplicate-send prevention per order/channel/event.
- Credentials are server-only (`src/lib/env.server.ts`).
- Protected retry endpoint: `POST /api/admin/notifications/retry` (admin session or `x-notification-secret` when `NOTIFICATION_RETRY_SECRET` is set).

## Outstanding items / manual steps

- **Apply migration:** run supabase/migrations/0006_sms_notifications.sql in Supabase SQL editor (required for SMS notification channels).
- **Enable automated SMS:** add a valid `SASUSYNC_API_KEY`, use an approved `SMS_SENDER_ID`, verify `SMS_BUSINESS_TO`, set `SMS_NOTIFICATIONS_ENABLED=true`, and test end-to-end.
- **Production deploy:** configure Netlify env vars, Supabase Auth redirect URLs, storage, and verify /api/health + live flows.
- **Live QA:** full customer/admin journey, store open/closed behavior, pricing/fees/payment states, realtime/fallback notifications, retries, responsive devices, and accessibility/performance.
- **Store availability:** store_settings.is_open may be alse in the live DB; open from Admin ? Settings/Dashboard when ready.
