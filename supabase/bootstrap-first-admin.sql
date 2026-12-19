-- Bootstrap First Super Admin for i Coach | Ihsan Coach
--
-- Prerequisites:
-- 1. In Supabase Dashboard -> Authentication -> Users -> Add user -> Create New User
--    (or Invite User) with the administrator's email address (e.g. ahmed@example.com).
-- 2. In Supabase Dashboard -> Authentication -> Providers -> Email:
--    DISABLE "Allow new users to sign up" (invite-only mode).
-- 3. Run this SQL in Supabase SQL Editor, replacing `ADMIN_EMAIL_HERE` with the exact email.

DO $$
DECLARE
  v_email text := lower(trim('ADMIN_EMAIL_HERE'));
  v_uid uuid;
BEGIN
  IF v_email = 'admin_email_here' OR v_email = '' THEN
    RAISE EXCEPTION 'Replace ADMIN_EMAIL_HERE with your actual admin email address before running.';
  END IF;

  SELECT id INTO v_uid
  FROM auth.users
  WHERE lower(email) = v_email
  LIMIT 1;

  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'No auth.users account found for %. Create the user in Supabase Auth Dashboard first.', v_email;
  END IF;

  -- Grant authoritative admin role in raw_app_meta_data (never user_metadata)
  UPDATE auth.users
  SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object(
    'role', 'admin',
    'full_name', COALESCE(raw_app_meta_data->>'full_name', 'Platform Administrator')
  )
  WHERE id = v_uid;

  -- Activate profile as admin
  INSERT INTO public.profiles (id, email, full_name, role, status)
  VALUES (v_uid, v_email, 'Platform Administrator', 'admin', 'active')
  ON CONFLICT (id) DO UPDATE
  SET role = 'admin',
      status = 'active',
      updated_at = now();

  -- Record bootstrap action in immutable audit log
  INSERT INTO public.audit_logs (actor_id, actor_email, action, target_id, target_email, details)
  VALUES (
    v_uid,
    v_email,
    'bootstrap_first_admin',
    v_uid,
    v_email,
    jsonb_build_object('source', 'sql_editor_bootstrap')
  );
END $$;
