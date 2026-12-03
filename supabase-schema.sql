-- Suits measurement app, run this once in Supabase: SQL Editor > New query > Run
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  style_notes text default '',
  measurements jsonb not null default '{}'::jsonb, -- values in INCHES as entered in the US view
  status text not null default 'New' check (status in ('New','Measurements confirmed','In production','Quality check','Shipped from India','Received in US','Alterations','Delivered')),
  created_at timestamptz default now()
);
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  side text not null check (side in ('US Studio','India Atelier')),
  author text default '',
  body text not null,
  created_at timestamptz default now()
);
-- Simple shared-team setup: allow the public (anon) key to read/write.
-- Tighten this later with Supabase Auth logins per person.
alter table orders enable row level security;
alter table comments enable row level security;
create policy "team access" on orders for all using (true) with check (true);
create policy "team access" on comments for all using (true) with check (true);
-- Tables created in the SQL Editor are not exposed to the API automatically.
-- These grants let the app's publishable (anon) key and logged in users use them.
grant select, insert, update, delete on public.orders to anon, authenticated;
grant select, insert, update, delete on public.comments to anon, authenticated;
