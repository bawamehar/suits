# Deploy the measurement app (free)

1. **Supabase (database + data):** supabase.com > sign up free > New project (name: suits).
   Run `supabase-schema.sql` in SQL Editor. Then Project Settings > API: copy Project URL + anon public key.
2. **App config:** in `app/`, copy `config.example.js` to `config.js` with those two values. Never use the service_role key.
3. **Cloudflare Pages (hosting, free, commercial use allowed):** dash.cloudflare.com > Workers & Pages > Create > Pages > Connect to Git > select this repo.
   Build settings: no build command, output directory = `app`. Deploy. You get a public URL like suits.pages.dev, share that one link with the US and India sides.
4. **Keep Supabase awake (free):** in this GitHub repo, Settings > Secrets > Actions, add `SUPABASE_URL` and `SUPABASE_ANON_KEY`. The included daily keep-alive workflow makes one small database read a day, which is normally enough to stop the free project pausing.
   If it ever does pause: Supabase Dashboard > project > **Resume project**. Data comes back with it; restore is available for up to 1 year. No payment needed to resume.

## Login (production decision, 2026-12-02)
No public sign-up, but login IS required before real use. A public no-login link would let anyone who gets the URL see and edit every customer's name and measurements, that is not production-grade.
Plan: Supabase Auth email logins, accounts created/invited by Mehar only (no sign-up button in the app). Role comes from the account: US accounts see the US Studio view, India tailor accounts see the India Atelier view. Replace the open "team access" RLS policies in supabase-schema.sql with authenticated-only policies before going live with real customers.

## Roles and orders screen (approved 2026-12-02)
- Admin (Mehar): creates every account, no public sign up. Can do everything.
- US tailor / staff: write access. Create and edit orders and measurements (inches view).
- India tailor: read access to measurements (cm view), plus commenting, plus updating order status. No editing measurements.
- Orders screen for everyone: all orders in one list with customer, style, current status, and last update. Status flow: New, Measurements confirmed, In production, Quality check, Shipped from India, Received in US, Alterations, Delivered.
