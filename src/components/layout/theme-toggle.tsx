import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

import { useT } from "@/lib/i18n";
import { useThemeStore } from "@/lib/stores/theme";

export function ThemeToggle() {
  const t = useT();
  const theme = useThemeStore((state) => state.theme);
  const toggle = useThemeStore((state) => state.toggle);
  const sync = useThemeStore((state) => state.sync);

  useEffect(() => {
    sync();
  }, [sync]);

  const Icon = theme === "dark" ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? t.nav.themeToLight : t.nav.themeToDark}
      className="relative grid size-9 place-items-center overflow-hidden rounded-full border bg-glass text-muted-foreground transition-colors hover:text-foreground"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{ duration: 0.2 }}
        >
          <Icon className="size-4" />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
