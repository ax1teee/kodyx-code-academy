import { Link, createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  Check,
  Clock,
  Lightbulb,
  ListChecks,
  Play,
  Send,
  Sparkles,
  ThumbsUp,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { CodeRunResult } from "@/lib/runner";

import { GlowCard } from "@/components/effects/glow-card";
import { SolutionsFeed } from "@/components/practice/solutions-feed";
import { CodeEditor } from "@/components/practice/code-editor";
import { TestResults } from "@/components/practice/test-results";
import { Markdown } from "@/components/content/markdown";
import { catalogLanguageById } from "@/content/catalog-languages";
import { practiceTasks, type PracticeTask } from "@/content/practice-tasks";
import { getCodeRunner } from "@/lib/runner";
import { useSolutionsStore, type ScoreBreakdown } from "@/lib/stores/solutions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/practice/$taskId")({
  head: ({ params }) => {
    const task = practiceTasks.find((t) => t.id === params.taskId);
    const title = task ? `${task.title} — практика — Kodyx` : "Kodyx";
    return {
      meta: [
        { title },
        { property: "og:title", content: title },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: PracticePage,
});

function SuccessOverlay({ score, elegant }: { score: number; elegant: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 grid place-items-center bg-background/70 backdrop-blur-sm"
    >
      {elegant && (
        <>
          {[...Array(14)].map((_, i) => (
            <motion.span
              key={i}
              className="absolute size-2 rounded-full"
              style={{
                left: `${50 + Math.cos((i / 14) * Math.PI * 2) * 30}%`,
                top: `${50 + Math.sin((i / 14) * Math.PI * 2) * 30}%`,
                background: "var(--brand)",
                boxShadow: "0 0 24px var(--brand)",
              }}
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: [0, 1.6, 0], opacity: [1, 0.9, 0] }}
              transition={{ duration: 1.4, delay: i * 0.06, ease: "easeOut" }}
            />
          ))}
        </>
      )}
      <motion.div
        initial={{ scale: 0.7, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glow-card p-8 text-center"
      >
        <motion.span
          className="mx-auto grid size-16 place-items-center rounded-full text-background"
          style={{ background: "var(--brand)", boxShadow: "var(--shadow-glow)" }}
          initial={{ rotate: -30, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {elegant ? <Sparkles className="size-8" /> : <Check className="size-8" strokeWidth={3} />}
        </motion.span>
        <p className="mt-5 text-2xl font-semibold tracking-tight">
          {elegant ? "Элегантное решение" : "Задача решена"}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">Оценка: {score} из 100</p>
      </motion.div>
    </motion.div>
  );
}

function ScoreCard({ score }: { score: ScoreBreakdown }) {
  const rows = [
    { label: "Корректность", value: score.correctness, max: 60 },
    { label: "Скорость", value: score.speed, max: 15 },
    { label: "Краткость и читаемость", value: score.brevity, max: 15 },
    { label: "Штраф за подсказки", value: -score.hintsPenalty, max: 10 },
  ];
  return (
    <div className="rounded-2xl border bg-glass p-5">
      <p className="text-xs tracking-wide text-muted-foreground uppercase">Оценка решения</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-gradient">{score.total}</p>
      <div className="mt-4 space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-3 text-sm">
            <span className="w-44 shrink-0 text-muted-foreground">{row.label}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
              <motion.div
                className={cn("h-full rounded-full", row.value < 0 ? "bg-destructive" : "bg-brand")}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (Math.abs(row.value) / row.max) * 100)}%` }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <span className="w-10 text-right font-mono text-xs">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SplitSolution({ userCode, task }: { userCode: string; task: PracticeTask }) {
  const userLines = userCode.split("\n");
  const refLines = task.reference.split("\n");
  const maxLen = Math.max(userLines.length, refLines.length);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border bg-glass p-4">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Ваше решение
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl border bg-[oklch(0.2_0.02_285)] p-4 font-mono text-[13px]">
          {userLines.map((line, i) => (
            <div key={i} className={cn(refLines[i] === line ? "" : "text-code-number")}>
              {line}
            </div>
          ))}
        </pre>
      </div>
      <div className="rounded-2xl border bg-glass p-4">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Эталонное решение
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl border bg-[oklch(0.2_0.02_285)] p-4 font-mono text-[13px] text-code-string">
          {refLines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </pre>
      </div>
      {maxLen === 0 && null}
      <div className="rounded-2xl border bg-glass p-4 md:col-span-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Почему так лучше
        </p>
        <ul className="mt-3 space-y-1.5 text-sm">
          {task.referenceNotes.techniques.map((technique) => (
            <li key={technique} className="flex items-start gap-2">
              <Sparkles className="mt-0.5 size-3.5 shrink-0 text-brand" />
              {technique}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1">
            <Clock className="size-3" /> Время: {task.referenceNotes.timeComplexity}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1">
            <ListChecks className="size-3" /> Память: {task.referenceNotes.memoryComplexity}
          </span>
        </div>
      </div>
    </div>
  );
}

function TaskList({ activeId }: { activeId: string | undefined }) {
  return (
    <div className="space-y-2">
      {practiceTasks.map((task) => {
        const language = catalogLanguageById(task.language)!;
        const active = task.id === activeId;
        return (
          <Link
            key={task.id}
            to="/practice/$taskId"
            params={{ taskId: task.id }}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3 transition-all",
              active ? "border-brand/50 bg-glass" : "hover:bg-glass",
            )}
          >
            <span
              className="grid size-8 shrink-0 place-items-center rounded-lg border font-mono text-[11px] font-semibold"
              style={{
                color: language.glow,
                backgroundColor: `color-mix(in oklab, ${language.glow} 12%, transparent)`,
              }}
            >
              {language.short}
            </span>
            <span className="min-w-0 flex-1 text-sm font-medium">{task.title}</span>
            <span className="text-xs text-muted-foreground">+{task.xp} XP</span>
          </Link>
        );
      })}
    </div>
  );
}

function PracticePage() {
  const { taskId } = Route.useParams();
  const task = practiceTasks.find((t) => t.id === taskId);
  const submit = useSolutionsStore((state) => state.submit);

  const [code, setCode] = useState(task?.starterCode ?? "");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [visibleHints, setVisibleHints] = useState(0);
  const [outcome, setOutcome] = useState<{
    score: ScoreBreakdown;
    code: string;
    elegant: boolean;
  } | null>(null);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<CodeRunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);
  const [retake, setRetake] = useState(0);
  const solved = useSolutionsStore((state) => (task ? state.best[task.id] !== undefined : false));

  const showHints = useMemo(() => task?.hints.slice(0, visibleHints) ?? [], [task, visibleHints]);

  if (!task) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center px-5 py-32">
        <GlowCard className="w-full p-8 text-center">
          <p className="text-lg font-semibold">Задача не найдена</p>
          <Link to="/catalog" className="btn btn-ghost mt-6">
            <ArrowLeft className="size-4" />В каталог
          </Link>
        </GlowCard>
      </main>
    );
  }

  const language = catalogLanguageById(task.language)!;

  /** Runs the open tests through the CodeRunner for this language. */
  async function handleRun() {
    setRunError(null);
    setRunning(true);
    try {
      const runner = getCodeRunner(task!.language);
      const result = await runner.run({
        language: task!.language,
        functionName: task!.functionName,
        code,
        tests: task!.tests,
      });
      setRunResult(result);
    } finally {
      setRunning(false);
    }
  }

  async function handleSubmit() {
    setRunning(true);
    setSubmitError(null);
    let record;
    try {
      record = await submit(task!, code, hintsUsed);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Не удалось сохранить решение.");
      return;
    } finally {
      setRunning(false);
    }
    if (record.result.passed) {
      setOutcome({
        score: record.score,
        code,
        elegant: record.score.total >= 90,
      });
      setTimeout(() => setOutcome(null), elegantTimeout(record.score.total));
    } else {
      setOutcome(null);
      setRetake((n) => n + 1);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pt-28 pb-24">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />В каталог
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside>
          <TaskList activeId={task.id} />
        </aside>

        <div className="min-w-0 space-y-6">
          <GlowCard glow={language.glow} className="p-6 sm:p-8" key={retake}>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full border px-3 py-1 text-xs font-medium"
                style={{
                  color: language.glow,
                  borderColor: `color-mix(in oklab, ${language.glow} 45%, transparent)`,
                  backgroundColor: `color-mix(in oklab, ${language.glow} 10%, transparent)`,
                }}
              >
                {language.name}
              </span>
              <span className="rounded-full border px-3 py-1 text-xs text-muted-foreground">
                {task.difficulty === "easy"
                  ? "Легкая"
                  : task.difficulty === "medium"
                    ? "Средняя"
                    : "Сложная"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs text-brand">
                <Award className="size-3" /> +{task.xp} XP
              </span>
            </div>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{task.title}</h1>
            <div className="mt-4">
              <Markdown source={task.statement.replace(/^(\s*)- /gm, "$1\n- ")} />
            </div>

            <div className="mt-6">
              <CodeEditor value={code} onChange={setCode} language={task.language} />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRun}
                disabled={running}
                className="btn btn-ghost btn-sm"
              >
                <Play className="size-4" />
                Запустить
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={running}
                className="btn btn-primary btn-sm"
              >
                <Send className="size-4" />
                {running ? "Проверяем…" : "Отправить"}
              </button>
              {submitError && (
                <p role="alert" className="text-sm text-destructive">
                  {submitError}
                </p>
              )}
              {outcome && (
                <button
                  type="button"
                  onClick={() => setCode(task.starterCode)}
                  className="btn btn-ghost btn-sm"
                >
                  Попробовать улучшить решение
                </button>
              )}
            </div>

            {runError && (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {runError}
              </p>
            )}
            {runResult && (
              <div className="mt-4">
                <TestResults result={runResult} />
              </div>
            )}

            {showHints.length > 0 && (
              <div className="mt-4 space-y-2">
                {showHints.map((hint, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-2 rounded-xl border bg-glass p-3 text-sm"
                  >
                    <Lightbulb className="mt-0.5 size-4 shrink-0 text-brand" />
                    {hint}
                  </motion.div>
                ))}
              </div>
            )}
            {visibleHints < task.hints.length && (
              <button
                type="button"
                onClick={() => {
                  setVisibleHints((n) => n + 1);
                  setHintsUsed((n) => n + 1);
                }}
                className="mt-3 text-sm text-brand hover:underline"
              >
                Показать подсказку ({task.hints.length - visibleHints} осталось)
              </button>
            )}
          </GlowCard>

          {outcome && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <ScoreCard score={outcome.score} />
                {outcome.elegant && (
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-brand/40 bg-glass p-6">
                    <span
                      className="grid size-14 place-items-center rounded-full"
                      style={{
                        background: "color-mix(in oklab, var(--brand) 15%, transparent)",
                        boxShadow: "var(--shadow-glow)",
                      }}
                    >
                      <Sparkles className="size-7 text-brand" />
                    </span>
                    <p className="text-sm font-semibold">Элегантное решение</p>
                    <button
                      type="button"
                      onClick={() => setLiked(true)}
                      className={cn("btn btn-ghost btn-sm", liked && "text-brand")}
                    >
                      <ThumbsUp className="size-4" />
                      {liked ? "Круто!" : "Круто 👍"}
                    </button>
                  </div>
                )}
              </div>
              <SplitSolution userCode={outcome.code} task={task} />
            </motion.div>
          )}

          <section>
            <h2 className="text-xl font-semibold tracking-tight">Лента решений</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Решения других учеников по этой задаче. Лайк можно поставить после того, как решите её
              сами.
            </p>
            <div className="mt-4">
              <SolutionsFeed taskId={task.id} viewerSolved={solved} />
            </div>
          </section>
        </div>
      </div>

      <AnimatePresence>
        {outcome && <SuccessOverlay score={outcome.score.total} elegant={outcome.elegant} />}
      </AnimatePresence>
    </main>
  );
}

function elegantTimeout(score: number): number {
  return score >= 90 ? 2200 : 1800;
}
