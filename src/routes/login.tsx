import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole, LogOut } from "lucide-react";
import { useEffect, useState } from "react";

import { GlowCard } from "@/components/effects/glow-card";
import { getDictionary, useT } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { useProgressStore } from "@/lib/stores/progress";

export const Route = createFileRoute("/login")({
  head: () => {
    const { login } = getDictionary();
    return {
      meta: [
        { title: login.metaTitle },
        { name: "description", content: login.metaDescription },
        { property: "og:title", content: login.metaTitle },
        { property: "og:description", content: login.metaDescription },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: LoginPage,
});

type Mode = "signin" | "signup";

function LoginPage() {
  const t = useT();
  const navigate = useNavigate();
  const userId = useAuthStore((state) => state.userId);
  const profile = useAuthStore((state) => state.profile);
  const signIn = useAuthStore((state) => state.signIn);
  const signUp = useAuthStore((state) => state.signUp);
  const signOut = useAuthStore((state) => state.signOut);
  const migrateGuestProgress = useProgressStore((state) => state.migrateGuestProgress);

  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    useAuthStore.getState().init();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const err =
      mode === "signin"
        ? await signIn(email, password)
        : await signUp(email, password, name || "Ученик");
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    if (mode === "signup") await migrateGuestProgress();
    void navigate({ to: "/" });
  }

  if (userId) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center px-5 py-32">
        <GlowCard className="w-full p-8 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl border bg-background text-brand">
            <LockKeyhole className="size-5" strokeWidth={1.75} />
          </span>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">
            {profile?.display_name ?? "Ученик"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {profile ? `${profile.xp} XP` : "Вы вошли в аккаунт"}
          </p>
          <button type="button" onClick={() => signOut()} className="btn btn-ghost mt-8 w-full">
            <LogOut className="size-4" />
            Выйти
          </button>
          <Link to="/" className="btn btn-primary mt-3 w-full">
            На главную
          </Link>
        </GlowCard>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-5 py-32">
      <GlowCard className="w-full p-8">
        <span className="mx-auto grid size-12 place-items-center rounded-xl border bg-background text-brand">
          <LockKeyhole className="size-5" strokeWidth={1.75} />
        </span>
        <h1 className="mt-6 text-center text-2xl font-semibold tracking-tight">
          {mode === "signin" ? "Вход" : "Регистрация"}
        </h1>
        <p className="mt-2 text-center text-sm text-pretty text-muted-foreground">
          {mode === "signin"
            ? "Прогресс гостевого режима перенесётся в аккаунт автоматически."
            : "Создайте аккаунт — весь локальный прогресс сохранится в профиле."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          {mode === "signup" && (
            <label className="block">
              <span className="text-xs font-medium text-muted-foreground">Имя</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                type="text"
                placeholder="Как вас называть?"
                className="mt-1 h-11 w-full rounded-xl border bg-glass px-3.5 text-sm outline-none focus:border-brand"
              />
            </label>
          )}
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Почта</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              required
              placeholder="you@example.com"
              className="mt-1 h-11 w-full rounded-xl border bg-glass px-3.5 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Пароль</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              required
              minLength={6}
              placeholder="Минимум 6 символов"
              className="mt-1 h-11 w-full rounded-xl border bg-glass px-3.5 text-sm outline-none focus:border-brand"
            />
          </label>

          {error && (
            <p className="rounded-xl bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? "Секунду…" : mode === "signin" ? "Войти" : "Создать аккаунт"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
          }}
          className="mt-4 w-full text-center text-sm text-brand hover:underline"
        >
          {mode === "signin" ? "Нет аккаунта? Зарегистрироваться" : "Уже есть аккаунт? Войти"}
        </button>

        <Link
          to="/"
          className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          На главную
        </Link>
      </GlowCard>
    </main>
  );
}
