-- GSoC 2027 Preparation Tracker — Initial PostgreSQL / Supabase Schema
-- Enforces UUID PKs, foreign keys, indexes, duplicate reschedule guards, and strict RLS.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum types for strong domain constraints
DO $$ BEGIN
  CREATE TYPE task_status AS ENUM ('not_started', 'in_progress', 'completed', 'rescheduled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE reschedule_actor AS ENUM ('auto', 'manual');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- 1. users (mirrors auth.users for relational integrity)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2. user_profiles (preparation profile & targets)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  goal TEXT NOT NULL DEFAULT 'Google Summer of Code 2027',
  start_date DATE NOT NULL DEFAULT '2027-01-01',
  target_deadline DATE NOT NULL DEFAULT '2027-03-30',
  programming_language TEXT NOT NULL DEFAULT 'C++',
  current_level TEXT NOT NULL DEFAULT 'Intermediate',
  github_experience TEXT NOT NULL DEFAULT 'Already contributed',
  interests TEXT NOT NULL DEFAULT 'Exploring different open-source domains',
  daily_study_target_minutes INTEGER NOT NULL DEFAULT 120 CHECK (daily_study_target_minutes BETWEEN 30 AND 720),
  weekly_study_target_minutes INTEGER NOT NULL DEFAULT 840 CHECK (weekly_study_target_minutes BETWEEN 60 AND 5040),
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  focus_topics TEXT[] NOT NULL DEFAULT ARRAY[
    'Modern C++',
    'Data Structures and Algorithms',
    'Git and GitHub',
    'Linux and terminal',
    'CMake and build systems',
    'Debugging using GDB',
    'Unit testing using GoogleTest',
    'Open-source contribution',
    'Exploring GSoC organizations',
    'Project proposal preparation'
  ],
  schedule_initialized BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. preparation_phases (Phases 1-5 per user)
CREATE TABLE IF NOT EXISTS public.preparation_phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  phase_number INTEGER NOT NULL CHECK (phase_number BETWEEN 1 AND 10),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT uq_user_phase_number UNIQUE (user_id, phase_number),
  CONSTRAINT chk_phase_dates CHECK (end_date >= start_date)
);

-- 4. tasks (daily preparation & custom tasks)
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  phase_id UUID REFERENCES public.preparation_phases(id) ON DELETE SET NULL,
  seed_key TEXT,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL,
  category TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  original_scheduled_date DATE NOT NULL,
  day_of_week TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL CHECK (estimated_minutes BETWEEN 5 AND 600),
  actual_minutes INTEGER NOT NULL DEFAULT 0 CHECK (actual_minutes >= 0),
  priority task_priority NOT NULL DEFAULT 'medium',
  status task_status NOT NULL DEFAULT 'not_started',
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  is_rescheduled BOOLEAN NOT NULL DEFAULT FALSE,
  reschedule_count INTEGER NOT NULL DEFAULT 0 CHECK (reschedule_count >= 0),
  last_rescheduled_weekend TEXT,
  notes TEXT NOT NULL DEFAULT '',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT uq_user_seed_key UNIQUE (user_id, seed_key)
);

-- 5. task_completion_history (immutable audit trail for accurate analytics)
CREATE TABLE IF NOT EXISTS public.task_completion_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('completed', 'reopened', 'in_progress')),
  completed_on_date DATE NOT NULL,
  was_rescheduled BOOLEAN NOT NULL DEFAULT FALSE,
  minutes_logged INTEGER NOT NULL DEFAULT 0 CHECK (minutes_logged >= 0),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 6. task_rescheduling_history (tracks every move while preserving original_scheduled_date)
CREATE TABLE IF NOT EXISTS public.task_rescheduling_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason TEXT NOT NULL DEFAULT 'Unfinished weekday task automatically moved to weekend',
  rescheduled_by reschedule_actor NOT NULL DEFAULT 'auto',
  weekend_key TEXT,
  rescheduled_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT chk_distinct_reschedule_dates CHECK (from_date <> to_date)
);

-- Prevent duplicate rescheduling records for the same task and date transition or weekend target
CREATE UNIQUE INDEX IF NOT EXISTS uq_reschedule_task_transition
  ON public.task_rescheduling_history (task_id, from_date, to_date);

CREATE UNIQUE INDEX IF NOT EXISTS uq_reschedule_task_auto_weekend
  ON public.task_rescheduling_history (task_id, weekend_key)
  WHERE rescheduled_by = 'auto' AND weekend_key IS NOT NULL;

-- 7. study_sessions (study timer logs)
CREATE TABLE IF NOT EXISTS public.study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  duration_minutes INTEGER NOT NULL DEFAULT 0 CHECK (duration_minutes >= 0),
  session_date DATE NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 8. user_settings (theme, capacities, weekly goals, notification preferences)
CREATE TABLE IF NOT EXISTS public.user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  saturday_capacity_minutes INTEGER NOT NULL DEFAULT 240 CHECK (saturday_capacity_minutes BETWEEN 30 AND 600),
  sunday_capacity_minutes INTEGER NOT NULL DEFAULT 240 CHECK (sunday_capacity_minutes BETWEEN 30 AND 600),
  weekly_goal_tasks INTEGER NOT NULL DEFAULT 14 CHECK (weekly_goal_tasks BETWEEN 1 AND 100),
  daily_reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  daily_reminder_time TEXT NOT NULL DEFAULT '20:00',
  weekend_recovery_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  auto_reschedule_prompt BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_tasks_user_scheduled_date ON public.tasks (user_id, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_tasks_user_original_date ON public.tasks (user_id, original_scheduled_date);
CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON public.tasks (user_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_user_category ON public.tasks (user_id, category);
CREATE INDEX IF NOT EXISTS idx_completion_history_user_task ON public.task_completion_history (user_id, task_id);
CREATE INDEX IF NOT EXISTS idx_completion_history_user_date ON public.task_completion_history (user_id, completed_on_date);
CREATE INDEX IF NOT EXISTS idx_reschedule_history_user_task ON public.task_rescheduling_history (user_id, task_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_user_date ON public.study_sessions (user_id, session_date);

-- Updated_at triggers
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_user_profiles_updated_at BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_preparation_phases_updated_at BEFORE UPDATE ON public.preparation_phases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_tasks_updated_at BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_study_sessions_updated_at BEFORE UPDATE ON public.study_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_user_settings_updated_at BEFORE UPDATE ON public.user_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Automatically provision user row, initial GSoC 2027 profile, and settings on auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_profiles (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_settings (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable Row Level Security (RLS) on every table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preparation_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_completion_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_rescheduling_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- Grant explicit schema & table privileges to `authenticated` (keep `anon` denied)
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

-- RLS Policies: strict user isolation
CREATE POLICY "Users select own row" ON public.users
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = id);
CREATE POLICY "Users insert own row" ON public.users
  FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = id);
CREATE POLICY "Users update own row" ON public.users
  FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Profiles isolated to owner" ON public.user_profiles
  FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Phases isolated to owner" ON public.preparation_phases
  FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Tasks isolated to owner" ON public.tasks
  FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Completion history isolated to owner" ON public.task_completion_history
  FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Rescheduling history isolated to owner" ON public.task_rescheduling_history
  FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Study sessions isolated to owner" ON public.study_sessions
  FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Settings isolated to owner" ON public.user_settings
  FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
