# Deploy the measurement app (free)

1. **Supabase (database + data):** supabase.com > sign up free > New project (name: suits).
   Run `supabase-schema.sql` in SQL Editor. Then Project Settings > API: copy Project URL + anon public key.
2. **App config:** in `app/`, copy `config.example.js` to `config.js` with those two values. Never use the service_role key.
3. **Cloudflare Pages (hosting, free, commercial use allowed):** dash.cloudflare.com > Workers & Pages > Create > Pages > Connect to Git > select this repo.
   Build settings: no build command, output directory = `app`. Deploy. You get a public URL like suits.pages.dev — share that one link with the US and India sides.
4. **Keep Supabase awake (free):** in this GitHub repo, Settings > Secrets > Actions, add `SUPABASE_URL` and `SUPABASE_ANON_KEY`. The included daily keep-alive workflow makes one small database read a day, which is normally enough to stop the free project pausing.
   If it ever does pause: Supabase Dashboard > project > **Resume project**. Data comes back with it; restore is available for up to 1 year. No payment needed to resume.
