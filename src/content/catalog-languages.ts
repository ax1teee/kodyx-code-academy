/** The 20 languages/technologies the Kodyx catalog covers. */
export interface CatalogLanguage {
  id: string;
  name: string;
  /** Short monogram shown inside the glowing tile. */
  short: string;
  glow: string;
  tagline: string;
}

export const catalogLanguages: CatalogLanguage[] = [
  {
    id: "python",
    name: "Python",
    short: "Py",
    glow: "oklch(0.7 0.14 245)",
    tagline: "Простой старт, данные и ИИ",
  },
  {
    id: "javascript",
    name: "JavaScript",
    short: "Js",
    glow: "oklch(0.8 0.16 92)",
    tagline: "Сайты и интерактивные интерфейсы",
  },
  {
    id: "typescript",
    name: "TypeScript",
    short: "Ts",
    glow: "oklch(0.65 0.16 255)",
    tagline: "Надёжный код для больших проектов",
  },
  {
    id: "java",
    name: "Java",
    short: "Jv",
    glow: "oklch(0.7 0.16 40)",
    tagline: "Enterprise-серверы и Android",
  },
  {
    id: "csharp",
    name: "C#",
    short: "C#",
    glow: "oklch(0.7 0.15 145)",
    tagline: "Игры на Unity и серверная логика",
  },
  {
    id: "cpp",
    name: "C++",
    short: "C++",
    glow: "oklch(0.64 0.15 262)",
    tagline: "Игры и высокая производительность",
  },
  {
    id: "c",
    name: "C",
    short: "C",
    glow: "oklch(0.66 0.14 230)",
    tagline: "Железо, микроконтроллеры, основы основ",
  },
  {
    id: "go",
    name: "Go",
    short: "Go",
    glow: "oklch(0.76 0.12 215)",
    tagline: "Быстрые серверы и сервисы",
  },
  {
    id: "rust",
    name: "Rust",
    short: "Rs",
    glow: "oklch(0.7 0.17 45)",
    tagline: "Скорость и безопасность памяти",
  },
  {
    id: "kotlin",
    name: "Kotlin",
    short: "Kt",
    glow: "oklch(0.66 0.22 300)",
    tagline: "Приложения для Android",
  },
  {
    id: "swift",
    name: "Swift",
    short: "Sw",
    glow: "oklch(0.7 0.19 35)",
    tagline: "Приложения для iPhone и Mac",
  },
  {
    id: "php",
    name: "PHP",
    short: "Ph",
    glow: "oklch(0.7 0.14 265)",
    tagline: "Сайты и CMS, на которых работает веб",
  },
  {
    id: "sql",
    name: "SQL",
    short: "SQL",
    glow: "oklch(0.65 0.15 200)",
    tagline: "Запросы к базам данных",
  },
  {
    id: "htmlcss",
    name: "HTML + CSS",
    short: "H+C",
    glow: "oklch(0.72 0.17 20)",
    tagline: "Первая страница в интернете",
  },
  {
    id: "dart",
    name: "Dart (Flutter)",
    short: "Dt",
    glow: "oklch(0.65 0.15 215)",
    tagline: "Одно приложение для iOS и Android",
  },
  {
    id: "ruby",
    name: "Ruby",
    short: "Rb",
    glow: "oklch(0.65 0.2 15)",
    tagline: "Быстрые веб-сервисы на Rails",
  },
  {
    id: "bash",
    name: "Bash",
    short: "Sh",
    glow: "oklch(0.7 0.1 145)",
    tagline: "Автоматизация в терминале",
  },
  {
    id: "r",
    name: "R",
    short: "R",
    glow: "oklch(0.68 0.15 245)",
    tagline: "Статистика и визуализация данных",
  },
  {
    id: "scala",
    name: "Scala",
    short: "Sc",
    glow: "oklch(0.7 0.16 225)",
    tagline: "Большие данные и Apache Spark",
  },
  {
    id: "solidity",
    name: "Solidity",
    short: "So",
    glow: "oklch(0.68 0.14 155)",
    tagline: "Смарт-контракты для Ethereum",
  },
];

export const catalogLanguageById = (id: string): CatalogLanguage | undefined =>
  catalogLanguages.find((language) => language.id === id);
