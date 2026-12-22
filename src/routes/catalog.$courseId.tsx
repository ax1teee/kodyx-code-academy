import { Link, createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock,
  FileText,
  ListChecks,
  Lock,
  Users,
} from "lucide-react";
import { useEffect } from "react";

import { Markdown } from "@/components/content/markdown";
import { GlowCard } from "@/components/effects/glow-card";
import { Reveal } from "@/components/effects/reveal";
import { catalogLanguageById } from "@/content/catalog-languages";
import { tasksForLanguage } from "@/content/practice-tasks";
import { courseById, totalLessons, type CourseLesson } from "@/content/courses";
import { lessonBody } from "@/content/lessons";
import { trackById } from "@/content/tracks";
import { format, formatNumber, getDictionary, useT } from "@/lib/i18n";
import { doneLessons as doneSelector, isLessonDone, useProgressStore } from "@/lib/stores/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/catalog/$courseId")({
  head: ({ params }) => {
    const language = catalogLanguageById(params.courseId);
    const title = language ? `${language.name} — курс для новичков — Kodyx` : "Kodyx";
    return {
      meta: [
        { title },
        { name: "description", content: language?.tagline ?? "Курс Kodyx" },
        { property: "og:title", content: title },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: CoursePage,
});

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-glass p-4">
      <span className="inline-flex size-9 items-center justify-center rounded-lg border bg-background text-brand">
        {icon}
      </span>
      <p className="mt-3 text-xs tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 text-lg font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function LessonRow({
  courseId,
  lesson,
  index,
  done,
  onToggle,
}: {
  courseId: string;
  lesson: CourseLesson;
  index: number;
  done: boolean;
  onToggle: (courseId: string, slug: string) => void;
}) {
  const t = useT();
  const hasText = lesson.slug !== undefined && lessonBody(lesson.slug) !== undefined;

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -20px 0px" }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="flex items-start gap-3 rounded-xl border bg-glass p-3.5"
    >
      {hasText && lesson.slug ? (
        <button
          type="button"
          aria-pressed={done}
          onClick={() => onToggle(courseId, lesson.slug!)}
          className={cn(
            "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border transition-all duration-200",
            done
              ? "border-transparent bg-brand text-background shadow-[0_0_16px_-2px_var(--brand)]"
              : "text-transparent hover:border-brand",
          )}
        >
          <Check className="size-3.5" strokeWidth={3} />
          <span className="sr-only">{t.course.progress}</span>
        </button>
      ) : (
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-muted-foreground">
          <Lock className="size-3" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-medium", done && "text-muted-foreground line-through")}>
          {lesson.title}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
          {lesson.minutes !== null ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" /> {lesson.minutes} {t.course.minutesShort}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-brand">
              <FileText className="size-3" /> {t.course.comingSoon}
            </span>
          )}
          <span>
            {lesson.taskCount} {t.course.tasksShort}
          </span>
        </p>
        {hasText && lesson.slug && (
          <div className="mt-3">
            <LessonPreview slug={lesson.slug} />
          </div>
        )}
      </div>
    </motion.li>
  );
}

function LessonPreview({ slug }: { slug: string }) {
  const t = useT();
  const body = lessonBody(slug);
  if (!body) return null;
  return (
    <details className="group">
      <summary className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-brand hover:underline">
        {t.course.continue}
        <ArrowRight className="size-3.5 transition-transform group-open:rotate-90" />
      </summary>
      <div className="mt-3 rounded-2xl border bg-background/60 p-5">
        <Markdown source={body} />
      </div>
    </details>
  );
}

function CoursePage() {
  const { courseId } = Route.useParams();
  const t = useT();
  const course = courseById(courseId);
  const language = catalogLanguageById(courseId);

  const progressState = useProgressStore();
  useEffect(() => {
    progressState.sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const toggleLesson = progressState.toggleLesson;
  const done = course ? doneSelector(progressState, course.id) : [];

  if (!course || !language) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center px-5 py-32">
        <GlowCard className="w-full p-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{t.notFound.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{t.notFound.text}</p>
          <Link to="/catalog" className="btn btn-ghost mt-8">
            <ArrowLeft className="size-4" />
            {t.course.backToCatalog}
          </Link>
        </GlowCard>
      </main>
    );
  }

  const lessonsTotal = totalLessons(course);
  const percent = lessonsTotal === 0 ? 0 : Math.round((done.length / lessonsTotal) * 100);
  const languageTasks = tasksForLanguage(courseId);

  return (
    <main className="mx-auto max-w-6xl px-5 pt-28 pb-24">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t.course.backToCatalog}
      </Link>

      {/* Hero */}
      <Reveal className="mt-6">
        <GlowCard glow={language.glow} className="p-6 sm:p-10">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
            <span
              className="grid size-20 shrink-0 place-items-center rounded-2xl border font-mono text-2xl font-semibold"
              style={{
                color: language.glow,
                backgroundColor: `color-mix(in oklab, ${language.glow} 12%, transparent)`,
                boxShadow: `0 12px 44px -10px color-mix(in oklab, ${language.glow} 70%, transparent)`,
              }}
            >
              {language.short}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full border px-3 py-1 text-xs font-medium"
                  style={{
                    color: language.glow,
                    borderColor: `color-mix(in oklab, ${language.glow} 45%, transparent)`,
                    backgroundColor: `color-mix(in oklab, ${language.glow} 10%, transparent)`,
                  }}
                >
                  {t.catalog.levels[course.level]}
                </span>
                {course.trackIds.map((trackId) => {
                  const track = trackById(trackId as never);
                  if (!track) return null;
                  return (
                    <span
                      key={trackId}
                      className="rounded-full border px-3 py-1 text-xs text-muted-foreground"
                    >
                      {t.catalog.tracks[track.nameKey]}
                    </span>
                  );
                })}
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                {language.name}
              </h1>
              <p className="mt-3 max-w-2xl text-pretty text-muted-foreground">
                {course.description}
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm mt-6"
                onClick={() => {
                  const first = course.modules.flatMap((m) => m.lessons).find((l) => l.slug);
                  if (first?.slug) toggleLesson(course.id, first.slug);
                }}
              >
                {done.length > 0 ? t.course.continue : t.course.start}
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </GlowCard>
      </Reveal>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          icon={<Users className="size-4" strokeWidth={1.75} />}
          label={t.catalog.sortPopularity}
          value={formatNumber(course.popularity)}
        />
        <Stat
          icon={<Clock className="size-4" strokeWidth={1.75} />}
          label={t.course.duration}
          value={`${course.hours} ч`}
        />
        <Stat
          icon={<ListChecks className="size-4" strokeWidth={1.75} />}
          label={t.course.tasks}
          value={String(course.taskCount)}
        />
        <Stat
          icon={<BookOpen className="size-4" strokeWidth={1.75} />}
          label={t.catalog.modulesLabel}
          value={String(course.modules.length)}
        />
      </div>

      {/* Progress */}
      <Reveal className="mt-10">
        <div className="rounded-2xl border bg-glass p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight">{t.course.progress}</h2>
            <p className="text-sm text-muted-foreground">
              {format(t.course.progressOf, {
                done: String(done.length),
                total: String(lessonsTotal),
              })}{" "}
              · {percent}%
            </p>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-secondary">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${language.glow}, color-mix(in oklab, ${language.glow} 55%, white))`,
                boxShadow: `0 0 16px color-mix(in oklab, ${language.glow} 70%, transparent)`,
              }}
              initial={false}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>
      </Reveal>

      {/* Program */}
      <h2 className="mt-14 text-2xl font-semibold tracking-tight sm:text-3xl">
        {t.course.program}
      </h2>
      <div className="mt-6 space-y-8">
        {course.modules.map((module, moduleIndex) => (
          <Reveal key={module.title} delay={moduleIndex * 0.05}>
            <section className="rounded-2xl border bg-glass p-5 sm:p-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm text-brand">
                  {String(moduleIndex + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{module.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{module.summary}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-3">
                {module.lessons.map((lesson, lessonIndex) => (
                  <LessonRow
                    key={lesson.title}
                    courseId={course.id}
                    lesson={lesson}
                    index={lessonIndex}
                    done={
                      lesson.slug !== undefined &&
                      isLessonDone(progressState, course.id, lesson.slug)
                    }
                    onToggle={toggleLesson}
                  />
                ))}
              </ul>
            </section>
          </Reveal>
        ))}
      </div>
      {/* Practice tasks */}
      <section className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.course.practice}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t.course.practiceIntro}</p>
        {languageTasks.length > 0 ? (
          <ul className="mt-6 space-y-3">
            {languageTasks.map((task, taskIndex) => {
              const difficultyLabel =
                task.difficulty === "easy"
                  ? "Легкая"
                  : task.difficulty === "medium"
                    ? "Средняя"
                    : "Сложная";
              return (
                <Reveal key={task.id} delay={taskIndex * 0.04}>
                  <li>
                    <Link
                      to="/practice/$taskId"
                      params={{ taskId: task.id }}
                      className="group flex flex-wrap items-center gap-3 rounded-2xl border bg-glass p-4 transition-all hover:border-brand/40"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{task.title}</span>
                        <span className="text-xs text-muted-foreground">{difficultyLabel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs text-brand">
                        <Award className="size-3" /> +{task.xp} XP
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm text-brand">
                        {t.course.solve}
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                </Reveal>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">{t.course.practiceEmpty}</p>
        )}
      </section>
    </main>
  );
}
