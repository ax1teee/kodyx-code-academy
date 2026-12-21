/*
# Practice, gamification and user data schema

1. Plain-English summary
   Adds the data layer for the practice section: user profiles with XP,
   submitted solutions with scores and likes, daily activity (streaks),
   and per-lesson course progress. Guests keep data locally; on sign-up
   the frontend migrates it into these tables.

2. New Tables
   - `profiles`: one per user (created by trigger on sign-up). Holds display
     name, avatar url, accumulated XP and the last active day.
   - `solutions`: every passed solution attempt. Public feed shows passed
     solutions of all users; score, hints used and execution time are stored.
   - `solution_likes`: one like per (solution, user). A user may like a
     solution only for a task they have passed themselves (enforced by policy).
   - `activity_days`: per-user per-day activity counters (tasks done, XP),
     the base for the GitHub-style streak calendar.
   - `user_lessons`: completed lessons per user per course.

3. Functions and triggers
   - `handle_new_user()`: SECURITY DEFINER trigger on `auth.users` insert,
     creates the profile row automatically.
   - `add_xp(amount)`: SECURITY DEFINER, atomically adds XP to the caller's
     profile. Callable only by `authenticated`.
   - `add_activity(p_xp int)`: SECURITY DEFINER, upserts today's activity row
     (increments counters) and refreshes `profiles.last_active`.

4. Security
   - RLS enabled on every new table.
   - `profiles`: public read (leaderboards, public profiles), owner may update
     only display name and avatar.
   - `solutions`: public read of passed solutions; authenticated users insert
     their own rows; owner can read even failed ones.
   - `solution_likes`: public read; owner inserts/deletes; insert only when the
     user has a passed solution for the same task.
   - `activity_days`, `user_lessons`: owner-scoped CRUD.
   - `add_xp` / `add_activity` revoked from PUBLIC and anon, granted to
     authenticated.

5. Notes
   - `user_id` columns default to `auth.uid()` so the client can insert
     without threading the id through.
   - All writes the frontend performs are granted explicitly.
*/

-- ---------- profiles ----------
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Ученик',
  avatar_url text,
  xp integer NOT NULL DEFAULT 0,
  last_active date,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON profiles TO anon, authenticated;
GRANT UPDATE (display_name, avatar_url) ON profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_public_read" ON profiles;
CREATE POLICY "profiles_public_read" ON profiles
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "profiles_owner_update" ON profiles;
CREATE POLICY "profiles_owner_update" ON profiles
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ---------- solutions ----------
CREATE TABLE IF NOT EXISTS solutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id text NOT NULL,
  language text NOT NULL,
  code text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  passed boolean NOT NULL DEFAULT false,
  hints_used integer NOT NULL DEFAULT 0,
  execution_ms integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS solutions_task_idx ON solutions (task_id);
CREATE INDEX IF NOT EXISTS solutions_user_idx ON solutions (user_id);
CREATE INDEX IF NOT EXISTS solutions_lang_idx ON solutions (language);

ALTER TABLE solutions ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON solutions TO anon, authenticated;
GRANT INSERT ON solutions TO authenticated;

DROP POLICY IF EXISTS "solutions_public_read_passed" ON solutions;
CREATE POLICY "solutions_public_read_passed" ON solutions
FOR SELECT TO anon, authenticated USING (passed = true OR auth.uid() = user_id);

DROP POLICY IF EXISTS "solutions_owner_insert" ON solutions;
CREATE POLICY "solutions_owner_insert" ON solutions
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- ---------- solution_likes ----------
CREATE TABLE IF NOT EXISTS solution_likes (
  solution_id uuid NOT NULL REFERENCES solutions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (solution_id, user_id)
);

ALTER TABLE solution_likes ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON solution_likes TO anon, authenticated;
GRANT INSERT, DELETE ON solution_likes TO authenticated;

DROP POLICY IF EXISTS "likes_public_read" ON solution_likes;
CREATE POLICY "likes_public_read" ON solution_likes
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "likes_owner_insert_solved_only" ON solution_likes;
CREATE POLICY "likes_owner_insert_solved_only" ON solution_likes
FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1
    FROM solutions target
    WHERE target.id = solution_id
      AND EXISTS (
        SELECT 1 FROM solutions mine
        WHERE mine.user_id = auth.uid()
          AND mine.task_id = target.task_id
          AND mine.passed = true
      )
  )
);

DROP POLICY IF EXISTS "likes_owner_delete" ON solution_likes;
CREATE POLICY "likes_owner_delete" ON solution_likes
FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- activity_days ----------
CREATE TABLE IF NOT EXISTS activity_days (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  tasks_done integer NOT NULL DEFAULT 0,
  xp integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

ALTER TABLE activity_days ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON activity_days TO authenticated;

DROP POLICY IF EXISTS "activity_owner_read" ON activity_days;
CREATE POLICY "activity_owner_read" ON activity_days
FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- ---------- user_lessons ----------
CREATE TABLE IF NOT EXISTS user_lessons (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id text NOT NULL,
  lesson_slug text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_slug)
);

ALTER TABLE user_lessons ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON user_lessons TO authenticated;

DROP POLICY IF EXISTS "lessons_owner_read" ON user_lessons;
CREATE POLICY "lessons_owner_read" ON user_lessons
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "lessons_owner_insert" ON user_lessons;
CREATE POLICY "lessons_owner_insert" ON user_lessons
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "lessons_owner_delete" ON user_lessons;
CREATE POLICY "lessons_owner_delete" ON user_lessons
FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- functions ----------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1), 'Ученик')
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.add_xp(amount integer)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE profiles SET xp = xp + GREATEST(amount, 0) WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.add_activity(p_xp integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  today date := current_date;
BEGIN
  INSERT INTO activity_days (user_id, day, tasks_done, xp)
  VALUES (auth.uid(), today, 1, GREATEST(p_xp, 0))
  ON CONFLICT (user_id, day)
  DO UPDATE SET
    tasks_done = activity_days.tasks_done + 1,
    xp = activity_days.xp + GREATEST(p_xp, 0);

  UPDATE profiles SET last_active = today WHERE id = auth.uid();
END;
$$;

REVOKE EXECUTE ON FUNCTION public.add_xp(integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.add_activity(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.add_xp(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.add_activity(integer) TO authenticated;
