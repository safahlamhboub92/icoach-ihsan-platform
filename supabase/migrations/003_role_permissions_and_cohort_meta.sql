-- i Coach | Ihsan Coach — Role Permissions, Tab Visibility, Non-Admin Progress Filtering & Cohort Metadata
-- Target: Supabase Postgres 17 (eu-central-1)

-- 1. Upgrade public.cohorts with status, schedule dates, and lead trainer name
ALTER TABLE public.cohorts
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'archived')),
  ADD COLUMN IF NOT EXISTS start_date date NULL,
  ADD COLUMN IF NOT EXISTS end_date date NULL,
  ADD COLUMN IF NOT EXISTS trainer_name text NOT NULL DEFAULT '';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'cohorts_date_order'
      AND conrelid = 'public.cohorts'::regclass
  ) THEN
    ALTER TABLE public.cohorts
      ADD CONSTRAINT cohorts_date_order
      CHECK (start_date IS NULL OR end_date IS NULL OR end_date >= start_date);
  END IF;
END
$$;

-- 2. Database-backed Role Permissions & Platform Tab Visibility
CREATE TABLE IF NOT EXISTS public.role_permissions (
  role text PRIMARY KEY CHECK (role IN ('admin', 'trainer', 'coach', 'client')),
  default_sessions integer[] NOT NULL DEFAULT ARRAY[1]
    CHECK (default_sessions <@ ARRAY[1,2,3,4,5,6,7,8,9,10]),
  use_cohort_sessions boolean NOT NULL DEFAULT true,
  can_view_coach_mode boolean NOT NULL DEFAULT true,
  can_view_client_mode boolean NOT NULL DEFAULT true,
  can_switch_view_mode boolean NOT NULL DEFAULT true,
  can_view_program_map boolean NOT NULL DEFAULT true,
  can_view_companion boolean NOT NULL DEFAULT true,
  can_view_security_backup boolean NOT NULL DEFAULT true,
  can_view_progress_chart boolean NOT NULL DEFAULT false,
  can_see_admin_in_progress boolean NOT NULL DEFAULT false,
  can_export_print boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_role_permissions_updated_at ON public.role_permissions;
CREATE TRIGGER trg_role_permissions_updated_at
  BEFORE UPDATE ON public.role_permissions
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

INSERT INTO public.role_permissions (
  role,
  default_sessions,
  use_cohort_sessions,
  can_view_coach_mode,
  can_view_client_mode,
  can_switch_view_mode,
  can_view_program_map,
  can_view_companion,
  can_view_security_backup,
  can_view_progress_chart,
  can_see_admin_in_progress,
  can_export_print
)
VALUES
  ('admin',   ARRAY[1,2,3,4,5,6,7,8,9,10], false, true,  true,  true,  true, true,  true,  true,  true,  true),
  ('trainer', ARRAY[1,2,3,4,5,6,7,8,9,10], false, true,  true,  true,  true, true,  true,  true,  false, true),
  ('coach',   ARRAY[1],                    true,  true,  true,  true,  true, true,  true,  false, false, true),
  ('client',  ARRAY[4,6,8],                false, false, true,  false, true, false, false, false, false, true)
ON CONFLICT (role) DO NOTHING;

ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.role_permissions FROM PUBLIC, anon;
GRANT SELECT ON TABLE public.role_permissions TO authenticated;
GRANT ALL ON TABLE public.role_permissions TO service_role;

-- 3. Private Helper Functions (SECURITY DEFINER, empty search_path)
CREATE OR REPLACE FUNCTION private.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.role
  FROM public.profiles p
  WHERE p.id = (SELECT auth.uid())
    AND p.status = 'active'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.can_view_progress_chart()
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
      AND (p.role = 'admin' OR COALESCE(rp.can_view_progress_chart, false))
  );
$$;

CREATE OR REPLACE FUNCTION private.is_target_admin(p_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = p_uid
      AND p.role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION private.effective_unlocked_sessions(p_user_id uuid)
RETURNS integer[]
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
  v_status text;
  v_cohort_id uuid;
  v_override integer[];
  v_cohort_sessions integer[];
  v_role_default integer[];
  v_use_cohort boolean;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN ARRAY[]::integer[];
  END IF;

  SELECT p.role, p.status, p.cohort_id, p.unlocked_sessions_override
  INTO v_role, v_status, v_cohort_id, v_override
  FROM public.profiles p
  WHERE p.id = p_user_id;

  IF NOT FOUND OR v_status <> 'active' THEN
    RETURN ARRAY[]::integer[];
  END IF;

  IF v_role = 'admin' THEN
    RETURN ARRAY[1,2,3,4,5,6,7,8,9,10];
  END IF;

  -- Explicit per-user override takes precedence for all non-admin roles (trainer, coach, client)
  IF v_override IS NOT NULL THEN
    RETURN v_override;
  END IF;

  SELECT rp.default_sessions, rp.use_cohort_sessions
  INTO v_role_default, v_use_cohort
  FROM public.role_permissions rp
  WHERE rp.role = v_role;

  IF COALESCE(v_use_cohort, v_role = 'coach') AND v_cohort_id IS NOT NULL THEN
    SELECT c.unlocked_sessions
    INTO v_cohort_sessions
    FROM public.cohorts c
    WHERE c.id = v_cohort_id;

    IF v_cohort_sessions IS NOT NULL THEN
      RETURN v_cohort_sessions;
    END IF;
  END IF;

  RETURN COALESCE(
    v_role_default,
    CASE
      WHEN v_role = 'trainer' THEN ARRAY[1,2,3,4,5,6,7,8,9,10]
      WHEN v_role = 'client' THEN ARRAY[4,6,8]
      ELSE ARRAY[1]
    END
  );
END;
$$;

CREATE OR REPLACE FUNCTION private.can_access_session(p_session_num integer, p_client_allowed boolean)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_status text;
BEGIN
  v_uid := (SELECT auth.uid());
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  SELECT p.status
  INTO v_status
  FROM public.profiles p
  WHERE p.id = v_uid;

  IF NOT FOUND OR v_status <> 'active' THEN
    RETURN false;
  END IF;

  RETURN p_session_num = ANY(private.effective_unlocked_sessions(v_uid));
END;
$$;

REVOKE ALL ON FUNCTION private.current_user_role() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.can_view_progress_chart() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_target_admin(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.effective_unlocked_sessions(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.can_access_session(integer, boolean) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION private.current_user_role() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.can_view_progress_chart() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_target_admin(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.effective_unlocked_sessions(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.can_access_session(integer, boolean) TO authenticated, service_role;

-- 4. RLS Policies (single permissive policy per table & action; wrapped in (SELECT ...))
DROP POLICY IF EXISTS role_permissions_select ON public.role_permissions;
CREATE POLICY role_permissions_select ON public.role_permissions
  FOR SELECT TO authenticated
  USING (
    role = (SELECT private.current_user_role())
    OR (SELECT private.is_active_admin())
  );

DROP POLICY IF EXISTS role_permissions_update_admin ON public.role_permissions;
CREATE POLICY role_permissions_update_admin ON public.role_permissions
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_active_admin()))
  WITH CHECK ((SELECT private.is_active_admin()));

DROP POLICY IF EXISTS profiles_select ON public.profiles;
CREATE POLICY profiles_select ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR (SELECT private.is_active_admin())
    OR ((SELECT private.can_view_progress_chart()) AND role <> 'admin')
  );

DROP POLICY IF EXISTS cohort_progress_select ON public.cohort_progress_summary;
CREATE POLICY cohort_progress_select ON public.cohort_progress_summary
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT private.is_active_admin())
    OR ((SELECT private.can_view_progress_chart()) AND NOT (SELECT private.is_target_admin(user_id)))
  );

DROP POLICY IF EXISTS cohorts_select ON public.cohorts;
CREATE POLICY cohorts_select ON public.cohorts
  FOR SELECT TO authenticated
  USING (
    id = (SELECT private.current_cohort_id())
    OR (SELECT private.is_active_admin())
    OR (SELECT private.can_view_progress_chart())
  );
