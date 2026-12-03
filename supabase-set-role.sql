-- Set a user's role for the suits app
-- Run this in Supabase: SQL Editor, New query
--
-- Why: the Add user screen and the user details panel do not show a role
-- or Raw User Meta Data field in this dashboard, so set the role with SQL.
-- The app reads the role from raw_user_meta_data:
--   india  locks the account to the India Atelier view (cm, read only)
--   us     US Studio view (inches, create and edit orders)
--   admin  Mehar, can switch views and do everything
--
-- Steps:
-- 1. First create the user in Authentication, Users, Add user
--    (email + password, tick Auto Confirm User).
-- 2. Copy one query below, replace the email with that user's exact email.
-- 3. Run it. Then run the check query at the bottom to confirm.
-- 4. The user must log out and log back in for the new role to apply.

-- India tailor
update auth.users
set raw_user_meta_data = '{"role":"india"}'::jsonb
where email = 'their-email@example.com';

-- US tailor / staff
-- update auth.users
-- set raw_user_meta_data = '{"role":"us"}'::jsonb
-- where email = 'their-email@example.com';

-- Admin (Mehar)
-- update auth.users
-- set raw_user_meta_data = '{"role":"admin"}'::jsonb
-- where email = 'your-email@example.com';

-- Check the role was set (replace the email)
select email, raw_user_meta_data
from auth.users
where email = 'their-email@example.com';
