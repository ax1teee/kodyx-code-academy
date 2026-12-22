import { create } from "zustand";

export type Theme = "dark" | "light";
export const THEME_STORAGE_KEY = "kodyx-theme";

/** Runs before first paint so a saved light theme never flashes dark. */
export const themeInitScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.classList.remove("dark")}catch(e){}`;

interface ThemeState {
  theme: Theme;
  /** Reads the theme the page actually rendered with. */
  sync: () => void;
  toggle: () => void;
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.classList.toggle("dark", theme === "dark");
  window.setTimeout(() => root.classList.remove("theme-switching"), 500);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this visit.
  }
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: "dark",
  sync: () =>
    set({ theme: document.documentElement.classList.contains("dark") ? "dark" : "light" }),
  toggle: () => {
    const theme: Theme = get().theme === "dark" ? "light" : "dark";
    apply(theme);
    set({ theme });
  },
}));
