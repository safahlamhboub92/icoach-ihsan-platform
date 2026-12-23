-- i Coach | Ihsan Coach — Tools Tab Permission & Trainee Self-Registration (Pending Approval, S1-8 Only)
-- Target: Supabase Postgres 17 (eu-central-1)

-- 1. Add can_view_tools column to public.role_permissions
ALTER TABLE public.role_permissions
  ADD COLUMN IF NOT EXISTS can_view_tools boolean NOT NULL DEFAULT true;

UPDATE public.role_permissions
  SET can_view_tools = (role <> 'client');

-- 2. Extend public.profiles.status CHECK constraint to allow 'pending_approval'
DO $$
DECLARE
  v_conname text;
BEGIN
  FOR v_conname IN
    SELECT c.conname
    FROM pg_constraint c
    WHERE c.conrelid = 'public.profiles'::regclass
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) LIKE '%status%'
  LOOP
    EXECUTE format('ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS %I', v_conname);
  END LOOP;
END
$$;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_status_check
  CHECK (status IN ('pending_approval', 'invited', 'active', 'suspended'));

-- 3. Private helper: private.can_view_tools()
CREATE OR REPLACE FUNCTION private.can_view_tools()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    LEFT JOIN public.role_permissions rp ON rp.role = p.role
    WHERE p.id = (SELECT auth.uid())
      AND p.status = 'active'
      AND (
        p.role = 'admin'
        OR (p.role <> 'client' AND COALESCE(rp.can_view_tools, false))
      )
  );
$$;

REVOKE ALL ON FUNCTION private.can_view_tools() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.can_view_tools() TO authenticated, service_role;

-- 4. Update private.handle_new_user() to enforce pending_approval + coach + S1-8 on public self-registration
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_is_admin_invited boolean;
  v_role text;
  v_status text;
  v_cohort_id uuid;
  v_invited_by uuid;
  v_require_mfa boolean;
  v_full_name text;
  v_override integer[];
BEGIN
  v_is_admin_invited := (COALESCE(NEW.raw_app_meta_data, '{}'::jsonb) ? 'invited_by')
    OR (NULLIF(NEW.raw_app_meta_data->>'role', '') IS NOT NULL);

  IF v_is_admin_invited THEN
    -- Admin-invited user flow (unchanged behavior)
    v_role := COALESCE(NULLIF(NEW.raw_app_meta_data->>'role', ''), 'coach');
    IF v_role NOT IN ('admin', 'trainer', 'coach', 'client') THEN
      v_role := 'coach';
    END IF;

    BEGIN
      v_cohort_id := NULLIF(NEW.raw_app_meta_data->>'cohort_id', '')::uuid;
    EXCEPTION WHEN OTHERS THEN
      v_cohort_id := NULL;
    END;

    BEGIN
      v_invited_by := NULLIF(NEW.raw_app_meta_data->>'invited_by', '')::uuid;
    EXCEPTION WHEN OTHERS THEN
      v_invited_by := NULL;
    END;

    v_require_mfa := COALESCE((NEW.raw_app_meta_data->>'require_mfa')::boolean, false);
    v_full_name := COALESCE(
      NULLIF(NEW.raw_app_meta_data->>'full_name', ''),
      NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
      ''
    );
    v_override := NULL;

    IF NEW.last_sign_in_at IS NOT NULL OR NEW.email_confirmed_at IS NOT NULL THEN
      v_status := 'active';
    ELSE
      v_status := 'invited';
    END IF;
  ELSE
    -- Public self-registration: Trainees ONLY, under admin approval, Sessions 1-8 ONLY
    v_role := 'coach';
    v_status := 'pending_approval';
    v_cohort_id := NULL;
    v_invited_by := NULL;
    v_require_mfa := false;
    v_override := ARRAY[1,2,3,4,5,6,7,8];
    v_full_name := COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), '');
  END IF;

  INSERT INTO public.profiles (
    id, email, full_name, role, status, cohort_id, unlocked_sessions_override, require_mfa, invited_by, last_sign_in_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    v_full_name,
    v_role,
    v_status,
    v_cohort_id,
    v_override,
    v_require_mfa,
    v_invited_by,
    NEW.last_sign_in_at
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;
