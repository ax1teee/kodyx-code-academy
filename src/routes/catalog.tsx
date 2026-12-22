import { Link, createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, ListChecks, Search, SlidersHorizontal, Users, X } from "lucide-react";
import { useMemo, useState } from "react";

import { GlowCard } from "@/components/effects/glow-card";
import { SectionHeading } from "@/components/section-heading";
import { catalogLanguages, catalogLanguageById } from "@/content/catalog-languages";
import { courses, type Course, type LevelId } from "@/content/courses";
import { tracks, trackById } from "@/content/tracks";
import { formatNumber, format, getDictionary, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/catalog")({
  head: () => {
    const { catalog } = getDictionary();
    return {
      meta: [
        { title: catalog.metaTitle },
        { name: "description", content: catalog.metaDescription },
        { property: "og:title", content: catalog.metaTitle },
        { property: "og:description", content: catalog.metaDescription },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: CatalogPage,
});

type SortId = "popularity" | "time" | "az";

interface Filters {
  query: string;
  languageId: string | null;
  trackId: string | null;
  level: LevelId | null;
  sort: SortId;
}

const emptyFilters: Filters = {
  query: "",
  languageId: null,
  trackId: null,
  level: null,
  sort: "popularity",
};

function applyFilters(all: Course[], filters: Filters): Course[] {
  const query = filters.query.trim().toLowerCase();
  const filtered = all.filter((course) => {
    if (filters.languageId && course.id !== filters.languageId) return false;
    if (filters.trackId && !course.trackIds.includes(filters.trackId)) return false;
    if (filters.level && course.level !== filters.level) return false;
    if (query) {
      const language = catalogLanguageById(course.id);
      const haystack =
        `${language?.name ?? ""} ${language?.tagline ?? ""} ${course.description}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
  return filtered.sort((a, b) => {
    if (filters.sort === "time") return a.hours - b.hours;
    if (filters.sort === "az") {
      const an = catalogLanguageById(a.id)?.name ?? "";
      const bn = catalogLanguageById(b.id)?.name ?? "";
      return an.localeCompare(bn, "ru");
    }
    return b.popularity - a.popularity;
  });
}

function FilterChip({
  active,
  glow,
  onClick,
  children,
}: {
  active: boolean;
  glow?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm transition-all duration-200",
        active
          ? "border-transparent text-foreground shadow-md"
          : "bg-glass text-muted-foreground hover:text-foreground",
      )}
      style={
        active && glow
          ? {
              backgroundColor: `color-mix(in oklab, ${glow} 22%, transparent)`,
              borderColor: `color-mix(in oklab, ${glow} 55%, transparent)`,
              boxShadow: `0 6px 24px -6px color-mix(in oklab, ${glow} 60%, transparent)`,
            }
          : active
            ? {
                backgroundColor: "color-mix(in oklab, var(--brand) 18%, transparent)",
                borderColor: "color-mix(in oklab, var(--brand) 50%, transparent)",
              }
            : undefined
      }
    >
      {children}
    </button>
  );
}

function CatalogPage() {
  const t = useT();
  const c = t.catalog;
  const [filters, setFilters] = useState<Filters>(emptyFilters);

  // Instant but batched: every keystroke recomputes the list once.
  const visible = useMemo(() => applyFilters(courses, filters), [filters]);
  const dirty =
    filters.query !== "" ||
    filters.languageId !== null ||
    filters.trackId !== null ||
    filters.level !== null;

  const set = (patch: Partial<Filters>) => setFilters((prev) => ({ ...prev, ...patch }));

  return (
    <main className="mx-auto max-w-6xl px-5 pt-28 pb-24">
      <SectionHeading eyebrow={c.title} title={c.title} subtitle={c.subtitle} />

      {/* Search + sort */}
      <div className="mt-12 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">{c.searchPlaceholder}</span>
          <input
            value={filters.query}
            onChange={(event) => set({ query: event.target.value })}
            placeholder={c.searchPlaceholder}
            className="h-12 w-full rounded-full border bg-glass pr-10 pl-11 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-brand"
          />
          {filters.query && (
            <button
              type="button"
              aria-label={c.reset}
              onClick={() => set({ query: "" })}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
        <label className="relative sm:w-56">
          <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">{c.sort}</span>
          <select
            value={filters.sort}
            onChange={(event) => set({ sort: event.target.value as SortId })}
            className="h-12 w-full appearance-none rounded-full border bg-glass pr-4 pl-11 text-sm outline-none"
          >
            <option value="popularity">{c.sortPopularity}</option>
            <option value="time">{c.sortTime}</option>
            <option value="az">{c.sortAz}</option>
          </select>
        </label>
      </div>

      {/* Language chips */}
      <div className="mt-6">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {c.language}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <FilterChip active={!filters.languageId} onClick={() => set({ languageId: null })}>
            {c.allLanguages}
          </FilterChip>
          {catalogLanguages.map((language) => (
            <FilterChip
              key={language.id}
              glow={language.glow}
              active={filters.languageId === language.id}
              onClick={() =>
                set({ languageId: filters.languageId === language.id ? null : language.id })
              }
            >
              {language.name}
            </FilterChip>
          ))}
        </div>
      </div>

      {/* Track chips */}
      <div className="mt-4">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {c.direction}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <FilterChip active={!filters.trackId} onClick={() => set({ trackId: null })}>
            {c.allDirections}
          </FilterChip>
          {tracks.map((track) => (
            <FilterChip
              key={track.id}
              glow={track.glow}
              active={filters.trackId === track.id}
              onClick={() => set({ trackId: filters.trackId === track.id ? null : track.id })}
            >
              {t.catalog.tracks[track.nameKey]}
            </FilterChip>
          ))}
        </div>
      </div>

      {/* Level chips */}
      <div className="mt-4">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {c.level}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <FilterChip active={!filters.level} onClick={() => set({ level: null })}>
            {c.allLevels}
          </FilterChip>
          {(Object.keys(c.levels) as LevelId[]).map((level) => (
            <FilterChip
              key={level}
              active={filters.level === level}
              onClick={() => set({ level: filters.level === level ? null : level })}
            >
              {c.levels[level]}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {format(c.found, { count: String(visible.length) })}
        </p>
        {dirty && (
          <button
            type="button"
            onClick={() => setFilters({ ...emptyFilters, sort: filters.sort })}
            className="text-sm font-medium text-brand hover:underline"
          >
            {c.reset}
          </button>
        )}
      </div>

      {/* Course grid, instantly animated on every filter change */}
      <motion.div layout className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((course) => {
            const language = catalogLanguageById(course.id)!;
            return (
              <motion.div
                key={course.id}
                layout
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -12 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <GlowCard tilt glow={language.glow} className="h-full">
                  <Link
                    to="/catalog/$courseId"
                    params={{ courseId: course.id }}
                    className="flex h-full flex-col rounded-[inherit] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className="grid size-11 shrink-0 place-items-center rounded-xl border font-mono text-sm font-semibold"
                        style={{
                          color: language.glow,
                          backgroundColor: `color-mix(in oklab, ${language.glow} 12%, transparent)`,
                          boxShadow: `0 8px 30px -8px color-mix(in oklab, ${language.glow} 70%, transparent)`,
                        }}
                      >
                        {language.short}
                      </span>
                      <span
                        className="rounded-full border px-2.5 py-1 text-[11px] font-medium"
                        style={{
                          color: language.glow,
                          borderColor: `color-mix(in oklab, ${language.glow} 45%, transparent)`,
                          backgroundColor: `color-mix(in oklab, ${language.glow} 10%, transparent)`,
                        }}
                      >
                        {c.levels[course.level]}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold tracking-tight">{language.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {language.tagline}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5" /> {formatNumber(course.popularity)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5" /> {course.hours} ч
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ListChecks className="size-3.5" /> {course.taskCount}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {course.trackIds.slice(0, 2).map((trackId) => {
                        const track = trackById(trackId as never);
                        if (!track) return null;
                        return (
                          <span
                            key={trackId}
                            className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground"
                          >
                            {t.catalog.tracks[track.nameKey]}
                          </span>
                        );
                      })}
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                      {c.open}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </GlowCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <div className="mt-10 text-center">
          <p className="text-lg font-semibold">{c.emptyTitle}</p>
          <p className="mt-2 text-sm text-muted-foreground">{c.emptyText}</p>
        </div>
      )}
    </main>
  );
}
