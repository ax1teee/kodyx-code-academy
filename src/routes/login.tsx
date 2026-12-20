import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole } from "lucide-react";

import { GlowCard } from "@/components/effects/glow-card";
import { getDictionary, useT } from "@/lib/i18n";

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

function LoginPage() {
  const t = useT();
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-5 py-32">
      <GlowCard className="w-full p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-xl border bg-background text-brand">
          <LockKeyhole className="size-5" strokeWidth={1.75} />
        </span>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">{t.login.title}</h1>
        <p className="mt-3 text-sm text-pretty text-muted-foreground">{t.login.text}</p>
        <Link to="/" className="btn btn-ghost mt-8">
          <ArrowLeft className="size-4" />
          {t.login.back}
        </Link>
      </GlowCard>
    </main>
  );
}
