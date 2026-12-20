import { useT } from "@/lib/i18n";

import { Logo } from "./logo";

export function Footer() {
  const t = useT();
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-10 text-sm text-muted-foreground sm:flex-row">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
          <span className="text-foreground">
            <Logo />
          </span>
          <span>{t.footer.tagline}</span>
        </div>
        <span>© 2026 Kodyx. {t.footer.rights}</span>
      </div>
    </footer>
  );
}
