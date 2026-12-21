import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { Magnetic } from "@/components/effects/magnetic";
import { useT } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";

import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const sections = ["languages", "directions", "how", "reviews"] as const;

export function Navbar() {
  const t = useT();
  const userId = useAuthStore((state) => state.userId);
  const profile = useAuthStore((state) => state.profile);
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3">
      <nav className="glass mx-auto max-w-6xl rounded-2xl border shadow-lg">
        <div className="flex h-14 items-center justify-between gap-4 px-4">
          <Link to="/" aria-label={t.nav.home} className="shrink-0 rounded-md">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            <li>
              <Link
                to="/catalog"
                className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {t.nav.catalog}
              </Link>
            </li>
            {sections.map((section) => (
              <li key={section}>
                <Link
                  to="/"
                  hash={section}
                  className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t.nav[section]}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Link
              to="/leaderboard"
              className="hidden rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              Лидерборд
            </Link>
            {userId ? (
              <Link
                to="/profile"
                aria-label={t.nav.profile}
                className="grid size-9 place-items-center rounded-full border bg-glass text-sm font-medium"
              >
                {(profile?.display_name ?? "У").slice(0, 1).toUpperCase()}
              </Link>
            ) : (
              <Magnetic strength={0.25}>
                <Link to="/login" className="btn btn-sm btn-primary">
                  {t.nav.login}
                </Link>
              </Magnetic>
            )}
            <button
              type="button"
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="grid size-9 place-items-center rounded-full border bg-glass text-muted-foreground md:hidden"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t md:hidden"
            >
              {sections.map((section) => (
                <li key={section}>
                  <Link
                    to="/"
                    hash={section}
                    onClick={() => setOpen(false)}
                    className="block px-5 py-3 text-sm text-muted-foreground hover:text-foreground"
                  >
                    {t.nav[section]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/catalog"
                  onClick={() => setOpen(false)}
                  className="block px-5 py-3 text-sm text-muted-foreground hover:text-foreground"
                >
                  {t.nav.catalog}
                </Link>
              </li>
            </motion.ul>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
