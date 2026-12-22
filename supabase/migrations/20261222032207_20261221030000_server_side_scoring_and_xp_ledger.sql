/*
# Server-side scoring, XP ledger and leaderboard

Moves score and XP calculation off the client:
- `practice_tasks`: server catalogue of tasks (base XP, reference length, max hints).
- `xp_ledger`: append-only record of every XP grant. A task can award at most its
  max XP in total; re-submitting only pays the difference when the score improves.
- `submit_solution(...)`: the only write path for solutions. Validates input,
  computes the score, stores the solution, appends to the ledger, updates the
  profile and today's activity atomically, and rate-limits submissions.
- `leaderboard(scope)`: all-time / weekly / per-language ranking based on XP.
- Removes the client-callable `add_xp` / `add_activity` and the direct
  INSERT grant on `solutions`.

Known limitation until the server-side code runner lands: `p_passed`,
`p_hints_used` and `p_execution_ms` are still reported by the browser, so XP is
bounded per task but correctness itself is not re-verified yet.
*/

-- ---------- practice_tasks ----------
CREATE TABLE IF NOT EXISTS public.practice_tasks (
  id text PRIMARY KEY,
  language text NOT NULL,
  base_xp integer NOT NULL CHECK (base_xp > 0),
  reference_lines integer NOT NULL CHECK (reference_lines > 0),
  max_hints integer NOT NULL DEFAULT 3 CHECK (max_hints BETWEEN 0 AND 10)
);

ALTER TABLE public.practice_tasks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.practice_tasks FROM anon, authenticated;
GRANT SELECT ON public.practice_tasks TO anon, authenticated;

DROP POLICY IF EXISTS "practice_tasks_public_read" ON public.practice_tasks;
CREATE POLICY "practice_tasks_public_read" ON public.practice_tasks
FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.practice_tasks (id, language, base_xp, reference_lines, max_hints) VALUES
  ('python-sum',        'python',     10, 2, 3),
  ('python-fizzbuzz',   'python',     15, 2, 3),
  ('python-palindrome', 'python',     25, 3, 3),
  ('js-two-sum',        'javascript', 30, 9, 3),
  ('js-capitalize',     'javascript', 10, 3, 3),
  ('js-chunk',          'javascript', 40, 6, 3),
  ('htmlcss-fizzdom',   'htmlcss',    15, 3, 3)
ON CONFLICT (id) DO UPDATE SET
  language = EXCLUDED.language,
  base_xp = EXCLUDED.base_xp,
  reference_lines = EXCLUDED.reference_lines,
  max_hints = EXCLUDED.max_hints;

-- ---------- solutions: lock down direct writes ----------
DELETE FROM public.solutions s WHERE NOT EXISTS (SELECT 1 FROM public.practice_tasks t WHERE t.id = s.task_id);

ALTER TABLE public.solutions
  ADD COLUMN IF NOT EXISTS xp_awarded integer NOT NULL DEFAULT 0;

ALTER TABLE public.solutions DROP CONSTRAINT IF EXISTS solutions_task_fk;
ALTER TABLE public.solutions
  ADD CONSTRAINT solutions_task_fk FOREIGN KEY (task_id) REFERENCES public.practice_tasks(id) ON DELETE CASCADE;

ALTER TABLE public.solutions DROP CONSTRAINT IF EXISTS solutions_code_len;
ALTER TABLE public.solutions
  ADD CONSTRAINT solutions_code_len CHECK (char_length(code) BETWEEN 1 AND 20000);

CREATE INDEX IF NOT EXISTS solutions_user_task_idx ON public.solutions (user_id, task_id);
CREATE INDEX IF NOT EXISTS solutions_user_created_idx ON public.solutions (user_id, created_at DESC);

REVOKE INSERT, UPDATE, DELETE ON public.solutions FROM anon, authenticated;
DROP POLICY IF EXISTS "solutions_owner_insert" ON public.solutions;

-- ---------- profiles: sane display names ----------
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_display_name_len;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_display_name_len CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 40);

-- ---------- xp_ledger ----------
CREATE TABLE IF NOT EXISTS public.xp_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id text NOT NULL REFERENCES public.practice_tasks(id) ON DELETE CASCADE,
  solution_id uuid REFERENCES public.solutions(id) ON DELETE SET NULL,
  amount integer NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS xp_ledger_user_task_idx ON public.xp_ledger (user_id, task_id);
CREATE INDEX IF NOT EXISTS xp_ledger_created_idx ON public.xp_ledger (created_at);

ALTER TABLE public.xp_ledger ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.xp_ledger FROM anon, authenticated;
GRANT SELECT ON public.xp_ledger TO authenticated;

DROP POLICY IF EXISTS "xp_ledger_owner_read" ON public.xp_ledger;
CREATE POLICY "xp_ledger_owner_read" ON public.xp_ledger
FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- ---------- remove client-callable XP functions ----------
DROP FUNCTION IF EXISTS public.add_xp(integer);
DROP FUNCTION IF EXISTS public.add_activity(integer);

-- ---------- harden the sign-up trigger ----------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name text;
BEGIN
  v_name := left(btrim(COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'name', ''), split_part(NEW.email, '@', 1), '')), 40);
  IF v_name = '' THEN
    v_name := 'Ученик';
  END IF;
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, v_name)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- ---------- submit_solution ----------
CREATE OR REPLACE FUNCTION public.submit_solution(
  p_task_id text,
  p_code text,
  p_passed boolean,
  p_hints_used integer,
  p_execution_ms integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_task public.practice_tasks%ROWTYPE;
  v_ms integer;
  v_code_lines integer;
  v_correctness integer := 0;
  v_speed integer := 0;
  v_brevity integer := 0;
  v_penalty integer;
  v_total integer;
  v_target_xp integer := 0;
  v_prev_xp integer;
  v_award integer := 0;
  v_first_pass boolean;
  v_prev_best integer;
  v_recent integer;
  v_solution_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '28000';
  END IF;

  SELECT * INTO v_task FROM public.practice_tasks WHERE id = p_task_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'unknown_task' USING ERRCODE = '22023';
  END IF;

  IF p_code IS NULL OR char_length(p_code) = 0 OR char_length(p_code) > 20000 THEN
    RAISE EXCEPTION 'invalid_code' USING ERRCODE = '22023';
  END IF;

  IF p_hints_used IS NULL OR p_hints_used < 0 OR p_hints_used > v_task.max_hints THEN
    RAISE EXCEPTION 'invalid_hints' USING ERRCODE = '22023';
  END IF;

  IF p_passed IS NOT TRUE THEN
    RAISE EXCEPTION 'not_passed' USING ERRCODE = '22023';
  END IF;

  -- Serialize submissions per user so the ledger math cannot race.
  PERFORM pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));

  SELECT count(*) INTO v_recent
  FROM public.solutions
  WHERE user_id = v_uid AND created_at > now() - interval '1 minute';
  IF v_recent >= 10 THEN
    RAISE EXCEPTION 'rate_limited' USING ERRCODE = 'P0001';
  END IF;

  v_ms := LEAST(GREATEST(COALESCE(p_execution_ms, 0), 0), 60000);

  SELECT count(*) INTO v_code_lines
  FROM regexp_split_to_table(p_code, E'\n') AS line
  WHERE btrim(line) <> '' AND left(btrim(line), 1) <> '#';

  v_correctness := 60;
  v_speed := round(GREATEST(0, 15 - LEAST(15, v_ms / 40.0)));
  v_brevity := round(GREATEST(0, 15 - GREATEST(0, v_code_lines - v_task.reference_lines) * 2));
  v_penalty := p_hints_used * 3;
  v_total := round(GREATEST(0, LEAST(100, v_correctness + v_speed + v_brevity - v_penalty)));

  IF v_total >= 60 THEN
    v_target_xp := GREATEST(
      1,
      v_task.base_xp
        + CASE WHEN v_total >= 90 THEN round(v_task.base_xp * 0.5)::integer ELSE 0 END
        - p_hints_used * round(v_task.base_xp * 0.1)::integer
    );
  END IF;

  SELECT COALESCE(sum(amount), 0) INTO v_prev_xp
  FROM public.xp_ledger WHERE user_id = v_uid AND task_id = v_task.id;

  SELECT max(score) INTO v_prev_best
  FROM public.solutions WHERE user_id = v_uid AND task_id = v_task.id AND passed;
  v_first_pass := v_prev_best IS NULL;

  v_award := GREATEST(0, v_target_xp - v_prev_xp);

  INSERT INTO public.solutions (user_id, task_id, language, code, score, passed, hints_used, execution_ms, xp_awarded)
  VALUES (v_uid, v_task.id, v_task.language, p_code, v_total, true, p_hints_used, v_ms, v_award)
  RETURNING id INTO v_solution_id;

  IF v_award > 0 THEN
    INSERT INTO public.xp_ledger (user_id, task_id, solution_id, amount)
    VALUES (v_uid, v_task.id, v_solution_id, v_award);
    UPDATE public.profiles SET xp = xp + v_award WHERE id = v_uid;
  END IF;

  INSERT INTO public.activity_days (user_id, day, tasks_done, xp)
  VALUES (v_uid, current_date, CASE WHEN v_first_pass THEN 1 ELSE 0 END, v_award)
  ON CONFLICT (user_id, day) DO UPDATE SET
    tasks_done = public.activity_days.tasks_done + CASE WHEN v_first_pass THEN 1 ELSE 0 END,
    xp = public.activity_days.xp + v_award;

  UPDATE public.profiles SET last_active = current_date WHERE id = v_uid;

  RETURN jsonb_build_object(
    'solution_id', v_solution_id,
    'score', jsonb_build_object(
      'total', v_total,
      'correctness', v_correctness,
      'speed', v_speed,
      'brevity', v_brevity,
      'hintsPenalty', v_penalty
    ),
    'xp_awarded', v_award,
    'best_score', GREATEST(v_total, COALESCE(v_prev_best, 0)),
    'first_pass', v_first_pass
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.submit_solution(text, text, boolean, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_solution(text, text, boolean, integer, integer) TO authenticated;

-- ---------- leaderboard ----------
CREATE OR REPLACE FUNCTION public.leaderboard(p_scope text, p_limit integer DEFAULT 25)
RETURNS TABLE (user_id uuid, display_name text, xp bigint)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_limit integer := LEAST(GREATEST(COALESCE(p_limit, 25), 1), 100);
BEGIN
  IF p_scope = 'all' THEN
    RETURN QUERY
      SELECT p.id, p.display_name, p.xp::bigint
      FROM public.profiles p
      WHERE p.xp > 0
      ORDER BY p.xp DESC, p.created_at ASC
      LIMIT v_limit;
  ELSIF p_scope = 'week' THEN
    RETURN QUERY
      SELECT l.user_id, p.display_name, sum(l.amount)::bigint AS total
      FROM public.xp_ledger l
      JOIN public.profiles p ON p.id = l.user_id
      WHERE l.created_at >= now() - interval '7 days'
      GROUP BY l.user_id, p.display_name
      ORDER BY total DESC
      LIMIT v_limit;
  ELSE
    RETURN QUERY
      SELECT l.user_id, p.display_name, sum(l.amount)::bigint AS total
      FROM public.xp_ledger l
      JOIN public.practice_tasks t ON t.id = l.task_id
      JOIN public.profiles p ON p.id = l.user_id
      WHERE t.language = p_scope
      GROUP BY l.user_id, p.display_name
      ORDER BY total DESC
      LIMIT v_limit;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.leaderboard(text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.leaderboard(text, integer) TO anon, authenticated;
