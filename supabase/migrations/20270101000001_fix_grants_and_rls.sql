-- Migration: Grant least-privilege table permissions to `authenticated`,
-- replace ALL existing policies on the 8 app tables with strict owner-only RLS,
-- add missing INSERT policy on `public.users`, and safely backfill existing auth users.

BEGIN;

-- 1. Schema & table privileges (deny `anon` and `PUBLIC`; allow `authenticated` gated by RLS)
GRANT USAGE ON SCHEMA public TO authenticated;

REVOKE ALL ON TABLE
  public.users,
  public.user_profiles,
  public.preparation_phases,
  public.tasks,
  public.task_completion_history,
  public.task_rescheduling_history,
  public.study_sessions,
  public.user_settings
FROM anon, public;

GRANT SELECT, INSERT, UPDATE ON TABLE public.users TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.user_profiles,
  public.preparation_phases,
  public.tasks,
  public.task_completion_history,
  public.task_rescheduling_history,
  public.study_sessions,
  public.user_settings
TO authenticated;

-- Note: No sequence grants are needed because all 8 tables use UUID primary keys
-- (`gen_random_uuid()` or `auth.users.id`), not SERIAL/IDENTITY sequences.

-- 2. Ensure Row Level Security remains strictly enabled on every table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preparation_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_completion_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_rescheduling_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- 3. Drop ALL existing policies on these 8 tables so no leftover permissive policy
-- (e.g., created manually in the dashboard) can bypass owner isolation.
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'users',
        'user_profiles',
        'preparation_phases',
        'tasks',
        'task_completion_history',
        'task_rescheduling_history',
        'study_sessions',
        'user_settings'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END
$$;

-- 4. Recreate strict owner-only RLS policies scoped to `authenticated`
CREATE POLICY "Users select own row" ON public.users
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users insert own row" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users update own row" ON public.users
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Profiles isolated to owner" ON public.user_profiles
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Phases isolated to owner" ON public.preparation_phases
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Tasks isolated to owner" ON public.tasks
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Completion history isolated to owner" ON public.task_completion_history
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Rescheduling history isolated to owner" ON public.task_rescheduling_history
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Study sessions isolated to owner" ON public.study_sessions
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Settings isolated to owner" ON public.user_settings
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- 5. Safely backfill baseline rows for any auth.users created before trigger/grants
-- (`ON CONFLICT DO NOTHING` avoids collisions on either `id` or `email` UNIQUE constraints).
INSERT INTO public.users (id, email, full_name)
SELECT
  au.id,
  COALESCE(NULLIF(au.email, ''), au.id::text || '@no-email.local'),
  COALESCE(au.raw_user_meta_data->>'full_name', '')
FROM auth.users au
ON CONFLICT DO NOTHING;

INSERT INTO public.user_profiles (user_id)
SELECT u.id
FROM public.users u
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_settings (user_id)
SELECT u.id
FROM public.users u
ON CONFLICT (user_id) DO NOTHING;

COMMIT;
