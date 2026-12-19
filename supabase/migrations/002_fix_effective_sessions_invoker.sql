-- Switch public.get_my_effective_sessions() from SECURITY DEFINER to SECURITY INVOKER
-- so signed-in users execute it with their own RLS/caller privileges while delegating
-- to private.effective_unlocked_sessions((SELECT auth.uid())).

CREATE OR REPLACE FUNCTION public.get_my_effective_sessions()
RETURNS integer[]
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT private.effective_unlocked_sessions((SELECT auth.uid()));
$$;

REVOKE ALL ON FUNCTION public.get_my_effective_sessions() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_effective_sessions() TO authenticated, service_role;
