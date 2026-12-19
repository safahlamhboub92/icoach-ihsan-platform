-- i Coach | Ihsan Coach — Hardened RBAC, Cohorts, Drip-Unlock, Curriculum & Audit Schema
-- Target: Supabase Postgres 17 (eu-central-1)

-- 1. Non-exposed private schema for SECURITY DEFINER helpers and triggers
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- 2. Cohorts table (drip-unlock management)
CREATE TABLE IF NOT EXISTS public.cohorts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  unlocked_sessions integer[] NOT NULL DEFAULT ARRAY[1]
    CHECK (unlocked_sessions <@ ARRAY[1,2,3,4,5,6,7,8,9,10]),
  notes text NOT NULL DEFAULT '',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cohorts_created_by ON public.cohorts(created_by);

-- 3. User Profiles & RBAC table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'coach'
    CHECK (role IN ('admin', 'trainer', 'coach', 'client')),
  status text NOT NULL DEFAULT 'invited'
    CHECK (status IN ('invited', 'active', 'suspended')),
  cohort_id uuid REFERENCES public.cohorts(id) ON DELETE SET NULL,
  unlocked_sessions_override integer[] NULL
    CHECK (unlocked_sessions_override IS NULL OR unlocked_sessions_override <@ ARRAY[1,2,3,4,5,6,7,8,9,10]),
  require_mfa boolean NOT NULL DEFAULT false,
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  invited_at timestamptz NOT NULL DEFAULT now(),
  last_sign_in_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_cohort_id ON public.profiles(cohort_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role_status ON public.profiles(role, status);
CREATE INDEX IF NOT EXISTS idx_profiles_invited_by ON public.profiles(invited_by);

-- 4. Private User Reflections & Answers (strictly isolated to owner; even admins cannot read)
CREATE TABLE IF NOT EXISTS public.user_progress (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Cohort Progress Summary (non-sensitive percentages for trainers & admins)
CREATE TABLE IF NOT EXISTS public.cohort_progress_summary (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  cohort_id uuid REFERENCES public.cohorts(id) ON DELETE SET NULL,
  completed_sessions integer[] NOT NULL DEFAULT ARRAY[]::integer[]
    CHECK (completed_sessions <@ ARRAY[1,2,3,4,5,6,7,8,9,10]),
  completion_pct integer NOT NULL DEFAULT 0 CHECK (completion_pct >= 0 AND completion_pct <= 100),
  answers_count integer NOT NULL DEFAULT 0 CHECK (answers_count >= 0),
  streak_days integer NOT NULL DEFAULT 0 CHECK (streak_days >= 0),
  last_active_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cohort_progress_cohort_id ON public.cohort_progress_summary(cohort_id);

-- 6. Immutable Audit Logs (append-only)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email text NOT NULL DEFAULT '',
  action text NOT NULL,
  target_id uuid NULL,
  target_email text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_id ON public.audit_logs(actor_id);

-- 7. Curriculum Meta & Sessions (RLS-gated intellectual property)
CREATE TABLE IF NOT EXISTS public.curriculum_meta (
  key text PRIMARY KEY,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.curriculum_sessions (
  session_num integer PRIMARY KEY CHECK (session_num BETWEEN 1 AND 10),
  client_allowed boolean NOT NULL DEFAULT false,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Private SECURITY DEFINER Helper Functions (empty search_path + fully qualified identifiers)
CREATE OR REPLACE FUNCTION private.is_active_user()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION private.is_active_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.status = 'active'
      AND p.role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION private.is_active_admin_or_trainer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.status = 'active'
      AND p.role IN ('admin', 'trainer')
  );
$$;

CREATE OR REPLACE FUNCTION private.current_cohort_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.cohort_id
  FROM public.profiles p
  WHERE p.id = (SELECT auth.uid())
    AND p.status = 'active'
  LIMIT 1;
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

  IF v_role IN ('admin', 'trainer') THEN
    RETURN ARRAY[1,2,3,4,5,6,7,8,9,10];
  END IF;

  IF v_role = 'client' THEN
    RETURN ARRAY[4,6,8];
  END IF;

  -- Coach role: explicit per-user override takes precedence over cohort drip-unlock
  IF v_override IS NOT NULL THEN
    RETURN v_override;
  END IF;

  IF v_cohort_id IS NOT NULL THEN
    SELECT c.unlocked_sessions
    INTO v_cohort_sessions
    FROM public.cohorts c
    WHERE c.id = v_cohort_id;

    IF v_cohort_sessions IS NOT NULL THEN
      RETURN v_cohort_sessions;
    END IF;
  END IF;

  RETURN ARRAY[1];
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
  v_role text;
  v_status text;
BEGIN
  v_uid := (SELECT auth.uid());
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  SELECT p.role, p.status
  INTO v_role, v_status
  FROM public.profiles p
  WHERE p.id = v_uid;

  IF NOT FOUND OR v_status <> 'active' THEN
    RETURN false;
  END IF;

  IF v_role = 'client' AND NOT COALESCE(p_client_allowed, false) THEN
    RETURN false;
  END IF;

  RETURN p_session_num = ANY(private.effective_unlocked_sessions(v_uid));
END;
$$;

REVOKE ALL ON FUNCTION private.is_active_user() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_active_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_active_admin_or_trainer() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.current_cohort_id() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.effective_unlocked_sessions(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.can_access_session(integer, boolean) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION private.is_active_user() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_active_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_active_admin_or_trainer() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.current_cohort_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.effective_unlocked_sessions(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.can_access_session(integer, boolean) TO authenticated, service_role;

-- Public helper RPC returning only the caller's effective unlocked session IDs
CREATE OR REPLACE FUNCTION public.get_my_effective_sessions()
RETURNS integer[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT private.effective_unlocked_sessions((SELECT auth.uid()));
$$;

REVOKE ALL ON FUNCTION public.get_my_effective_sessions() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_effective_sessions() TO authenticated, service_role;

-- 9. Triggers (timestamps, auth user provisioning, anti-privilege-escalation, anti-last-admin loss, audit immutability)
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
  v_status text;
  v_cohort_id uuid;
  v_invited_by uuid;
  v_require_mfa boolean;
  v_full_name text;
BEGIN
  -- Security: role/cohort_id MUST come from raw_app_meta_data (admin-only), never raw_user_meta_data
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

  IF NEW.last_sign_in_at IS NOT NULL OR NEW.email_confirmed_at IS NOT NULL THEN
    v_status := 'active';
  ELSE
    v_status := 'invited';
  END IF;

  INSERT INTO public.profiles (
    id, email, full_name, role, status, cohort_id, require_mfa, invited_by, last_sign_in_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    v_full_name,
    v_role,
    v_status,
    v_cohort_id,
    v_require_mfa,
    v_invited_by,
    NEW.last_sign_in_at
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION private.sync_auth_user_to_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.profiles
  SET
    last_sign_in_at = COALESCE(NEW.last_sign_in_at, last_sign_in_at),
    email = COALESCE(NULLIF(NEW.email, ''), email),
    status = CASE
      WHEN status = 'invited' AND (NEW.last_sign_in_at IS NOT NULL OR NEW.email_confirmed_at IS NOT NULL)
        THEN 'active'
      ELSE status
    END,
    updated_at = now()
  WHERE id = NEW.id;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION private.guard_profile_self_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_jwt_role text;
BEGIN
  v_jwt_role := NULLIF(current_setting('request.jwt.claim.role', true), '');

  -- Allow service_role (Edge Function admin-api) and privileged DB roles (migrations / SQL editor)
  IF v_jwt_role = 'service_role'
     OR current_user IN ('postgres', 'supabase_admin', 'supabase_auth_admin')
     OR pg_trigger_depth() > 1 THEN
    RETURN NEW;
  END IF;

  -- Authenticated users may only update their own full_name
  IF NEW.id <> (SELECT auth.uid())
     OR NEW.role IS DISTINCT FROM OLD.role
     OR NEW.status IS DISTINCT FROM OLD.status
     OR NEW.cohort_id IS DISTINCT FROM OLD.cohort_id
     OR NEW.unlocked_sessions_override IS DISTINCT FROM OLD.unlocked_sessions_override
     OR NEW.require_mfa IS DISTINCT FROM OLD.require_mfa
     OR NEW.email IS DISTINCT FROM OLD.email
     OR NEW.invited_by IS DISTINCT FROM OLD.invited_by
     OR NEW.invited_at IS DISTINCT FROM OLD.invited_at THEN
    RAISE EXCEPTION 'Protected profile attributes can only be modified by an administrator';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION private.prevent_last_admin_loss()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_other_active_admins integer;
BEGIN
  IF OLD.role = 'admin' AND OLD.status = 'active' THEN
    IF TG_OP = 'DELETE' OR NEW.role <> 'admin' OR NEW.status <> 'active' THEN
      -- Allow cascading delete triggered by auth.users deletion (checked in Edge Function for API deletes)
      IF TG_OP = 'DELETE' AND pg_trigger_depth() > 1 THEN
        RETURN OLD;
      END IF;

      SELECT COUNT(*) INTO v_other_active_admins
      FROM public.profiles
      WHERE role = 'admin' AND status = 'active' AND id <> OLD.id;

      IF v_other_active_admins = 0 THEN
        RAISE EXCEPTION 'Cannot remove, suspend, or demote the last active administrator';
      END IF;
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION private.sync_cohort_summary_cohort()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  SELECT p.cohort_id INTO NEW.cohort_id
  FROM public.profiles p
  WHERE p.id = NEW.user_id;

  NEW.last_active_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION private.immutable_audit_logs()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only and cannot be updated or deleted';
END;
$$;

DROP TRIGGER IF EXISTS trg_cohorts_updated_at ON public.cohorts;
CREATE TRIGGER trg_cohorts_updated_at
  BEFORE UPDATE ON public.cohorts
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_user_progress_updated_at ON public.user_progress;
CREATE TRIGGER trg_user_progress_updated_at
  BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_guard_self_update ON public.profiles;
CREATE TRIGGER trg_profiles_guard_self_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.guard_profile_self_update();

DROP TRIGGER IF EXISTS trg_profiles_prevent_last_admin ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_last_admin
  BEFORE UPDATE OR DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.prevent_last_admin_loss();

DROP TRIGGER IF EXISTS trg_cohort_summary_sync ON public.cohort_progress_summary;
CREATE TRIGGER trg_cohort_summary_sync
  BEFORE INSERT OR UPDATE ON public.cohort_progress_summary
  FOR EACH ROW EXECUTE FUNCTION private.sync_cohort_summary_cohort();

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION private.immutable_audit_logs();

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE OF last_sign_in_at, email_confirmed_at, email ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.sync_auth_user_to_profile();

-- 10. Row Level Security (RLS) Policies — zero multiple permissive policies, all (select ...) wrapped
ALTER TABLE public.cohorts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cohort_progress_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_sessions ENABLE ROW LEVEL SECURITY;

-- cohorts
CREATE POLICY cohorts_select ON public.cohorts
  FOR SELECT TO authenticated
  USING (
    id = (SELECT private.current_cohort_id())
    OR (SELECT private.is_active_admin_or_trainer())
  );

CREATE POLICY cohorts_insert_admin ON public.cohorts
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_active_admin()));

CREATE POLICY cohorts_update_admin ON public.cohorts
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_active_admin()))
  WITH CHECK ((SELECT private.is_active_admin()));

CREATE POLICY cohorts_delete_admin ON public.cohorts
  FOR DELETE TO authenticated
  USING ((SELECT private.is_active_admin()));

-- profiles
CREATE POLICY profiles_select ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR (SELECT private.is_active_admin_or_trainer())
  );

CREATE POLICY profiles_update_self ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) AND (SELECT private.is_active_user()))
  WITH CHECK (id = (SELECT auth.uid()) AND (SELECT private.is_active_user()));

-- user_progress (strictly isolated to owner)
CREATE POLICY user_progress_select_own ON public.user_progress
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND (SELECT private.is_active_user()));

CREATE POLICY user_progress_insert_own ON public.user_progress
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND (SELECT private.is_active_user()));

CREATE POLICY user_progress_update_own ON public.user_progress
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) AND (SELECT private.is_active_user()))
  WITH CHECK (user_id = (SELECT auth.uid()) AND (SELECT private.is_active_user()));

CREATE POLICY user_progress_delete_own ON public.user_progress
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()) AND (SELECT private.is_active_user()));

-- cohort_progress_summary
CREATE POLICY cohort_progress_select ON public.cohort_progress_summary
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT private.is_active_admin_or_trainer())
  );

CREATE POLICY cohort_progress_insert_own ON public.cohort_progress_summary
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND (SELECT private.is_active_user()));

CREATE POLICY cohort_progress_update_own ON public.cohort_progress_summary
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) AND (SELECT private.is_active_user()))
  WITH CHECK (user_id = (SELECT auth.uid()) AND (SELECT private.is_active_user()));

-- audit_logs (read-only for active admins; writes only via service_role / triggers)
CREATE POLICY audit_logs_select_admin ON public.audit_logs
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_admin()));

-- curriculum_meta (all active users)
CREATE POLICY curriculum_meta_select ON public.curriculum_meta
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_user()));

-- curriculum_sessions (RLS-gated drip unlock & client filter)
CREATE POLICY curriculum_sessions_select ON public.curriculum_sessions
  FOR SELECT TO authenticated
  USING ((SELECT private.can_access_session(session_num, client_allowed)));

-- 11. Starter Cohorts
INSERT INTO public.cohorts (name, unlocked_sessions, notes)
VALUES
  ('Cohort 01 — Full Access', ARRAY[1,2,3,4,5,6,7,8,9,10], 'Full 10-session curriculum access'),
  ('Cohort 02 — Foundations', ARRAY[1,2,3], 'Drip-unlock starter cohort (Sessions 1-3)')
ON CONFLICT (name) DO NOTHING;
