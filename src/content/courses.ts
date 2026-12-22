/**
 * Course catalog: every language has one course built from a static program.
 * Real lesson Markdown lives in `lessons.ts`; courses without it render
 * "lecture coming soon" placeholders.
 */

export type LevelId = "beginner" | "intermediate" | "advanced";

export interface Course {
  /** Same id as its catalog language. */
  id: string;
  level: LevelId;
  /** Students who started, drives "popularity". */
  popularity: number;
  hours: number;
  taskCount: number;
  trackIds: string[];
  description: string;
  modules: CourseModule[];
}

export interface CourseModule {
  title: string;
  summary: string;
  lessons: CourseLesson[];
}

export interface CourseLesson {
  title: string;
  /** Minutes, or null for a placeholder lesson without a text yet. */
  minutes: number | null;
  /** Markdown body present in `lessons.ts`. */
  slug?: string;
  taskCount: number;
}

export const courses: Course[] = [
  {
    id: "python",
    level: "beginner",
    popularity: 9800,
    hours: 42,
    taskCount: 240,
    trackIds: ["backend", "datascience", "dataengineer", "fullstack"],
    description:
      "Первый язык для большинства новичков: простой синтаксис, мгновенный результат и применение от анализа данных до веб-сервисов. Начнём с переменных и циклов, а закончим собственным ботом.",
    modules: [
      {
        title: "Первые шаги в Python",
        summary: "Как запускается программа, из чего состоит код и как вывести первое сообщение.",
        lessons: [
          { title: "Первый код: print", minutes: 6, slug: "python/first-print", taskCount: 5 },
          { title: "Переменные и числа", minutes: 8, slug: "python/variables", taskCount: 7 },
          { title: "Строки и f-строки", minutes: 9, slug: "python/strings", taskCount: 6 },
          { title: "Условия if / else", minutes: 10, slug: "python/conditionals", taskCount: 8 },
        ],
      },
      {
        title: "Циклы и списки",
        summary: "Повторяем действия и собираем данные в списки.",
        lessons: [
          { title: "Списки", minutes: null, taskCount: 6 },
          { title: "Цикл for", minutes: null, taskCount: 6 },
        ],
      },
      {
        title: "Функции и проекты",
        summary: "Собственный код и первый проект — бот-подсказка.",
        lessons: [
          { title: "Функции", minutes: null, taskCount: 6 },
          { title: "Проект: бот-собеседник", minutes: null, taskCount: 8 },
        ],
      },
    ],
  },
  {
    id: "javascript",
    level: "beginner",
    popularity: 9100,
    hours: 38,
    taskCount: 210,
    trackIds: ["frontend", "fullstack", "backend"],
    description:
      "Язык, на котором работает каждый сайт. Вы начнёте с простых скриптов, научитесь менять страницу на лету и в конце сделаете интерактивный мини-проект.",
    modules: [
      {
        title: "Первые шаги в JavaScript",
        summary: "Переменные, вывод в консоль и первые вычисления.",
        lessons: [
          {
            title: "Первый код: console.log",
            minutes: 5,
            slug: "javascript/first-log",
            taskCount: 5,
          },
          {
            title: "Переменные let и const",
            minutes: 8,
            slug: "javascript/variables",
            taskCount: 6,
          },
          {
            title: "Строки и шаблонные литералы",
            minutes: 9,
            slug: "javascript/strings",
            taskCount: 6,
          },
        ],
      },
      {
        title: "Условия и циклы",
        summary: "Программа принимает решения и повторяет действия.",
        lessons: [
          { title: "Условия if / else", minutes: null, taskCount: 7 },
          { title: "Цикл for", minutes: null, taskCount: 6 },
        ],
      },
      {
        title: "Функции и DOM",
        summary: "Оживляем страницу: реакции на клик, смена текста.",
        lessons: [
          { title: "Функции", minutes: null, taskCount: 6 },
          { title: "Проект: счётчик кликов", minutes: null, taskCount: 8 },
        ],
      },
    ],
  },
  {
    id: "typescript",
    level: "intermediate",
    popularity: 5400,
    hours: 30,
    taskCount: 150,
    trackIds: ["frontend", "backend", "fullstack"],
    description:
      "JavaScript, который проверяет сам себя. Типы помогают ловить ошибки до запуска, поэтому большие проекты проще поддерживать.",
    modules: [
      {
        title: "Зачем типы",
        summary: "Аннотации, интерфейсы и первые выгоды от типов.",
        lessons: [
          { title: "Базовые типы", minutes: null, taskCount: 5 },
          { title: "Интерфейсы", minutes: null, taskCount: 5 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "htmlcss",
    level: "beginner",
    popularity: 8700,
    hours: 26,
    taskCount: 130,
    trackIds: ["frontend", "fullstack"],
    description:
      "Самое простое начало в программировании: строите страницу текстом и стилями и сразу видите результат в браузере.",
    modules: [
      {
        title: "Первая страница",
        summary: "Теги, заголовки, параграфы и первый CSS-стиль.",
        lessons: [
          { title: "Скелет HTML-страницы", minutes: 5, slug: "htmlcss/first-page", taskCount: 4 },
          { title: "Заголовки и текст", minutes: 8, slug: "htmlcss/headings", taskCount: 6 },
          { title: "Первые CSS-стили", minutes: 9, slug: "htmlcss/css", taskCount: 6 },
        ],
      },
      {
        title: "Ссылки и картинки",
        summary: "Делаем страницу живой и полезной.",
        lessons: [
          { title: "Ссылки", minutes: null, taskCount: 5 },
          { title: "Картинки", minutes: null, taskCount: 5 },
        ],
      },
    ],
  },
  {
    id: "java",
    level: "intermediate",
    popularity: 6200,
    hours: 45,
    taskCount: 200,
    trackIds: ["backend", "mobile", "fullstack"],
    description:
      "Классика больших серверов и Android-приложений. Разберём классы, объекты и то, как из них строят крупные системы.",
    modules: [
      {
        title: "Первые шаги в Java",
        summary: "Класс, метод main и вывод в консоль.",
        lessons: [
          { title: "Первый код: System.out", minutes: null, taskCount: 4 },
          { title: "Типы и переменные", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "csharp",
    level: "intermediate",
    popularity: 5900,
    hours: 40,
    taskCount: 190,
    trackIds: ["gamedev", "backend", "fullstack"],
    description:
      "Язык Unity и серверов на .NET. Понятный синтаксис и мощные библиотеки — от первой консольной программы до 3D-сцены.",
    modules: [
      {
        title: "Первые шаги в C#",
        summary: "Переменные, вывод и типы.",
        lessons: [
          { title: "Первый код: Console", minutes: null, taskCount: 4 },
          { title: "Переменные и типы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "cpp",
    level: "advanced",
    popularity: 4800,
    hours: 50,
    taskCount: 220,
    trackIds: ["gamedev", "embedded", "backend"],
    description:
      "Полный контроль над памятью и максимальная скорость. Сложнее других, но именно на нём пишут движки игр и критичные системы.",
    modules: [
      {
        title: "Первые шаги в C++",
        summary: "Компиляция, вывод и типы.",
        lessons: [
          { title: "Первый код: cout", minutes: null, taskCount: 4 },
          { title: "Переменные и типы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "c",
    level: "advanced",
    popularity: 3900,
    hours: 44,
    taskCount: 180,
    trackIds: ["embedded", "backend", "cybersecurity"],
    description:
      "Базовый язык всей вычислительной техники. Память, указатели и байты — здесь вы поймёте, как компьютер работает на самом деле.",
    modules: [
      {
        title: "Первые шаги в C",
        summary: "printf, типы и компиляция.",
        lessons: [
          { title: "Первый код: printf", minutes: null, taskCount: 4 },
          { title: "Переменные и типы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "go",
    level: "intermediate",
    popularity: 5100,
    hours: 28,
    taskCount: 140,
    trackIds: ["backend", "devops", "fullstack"],
    description:
      "Минимум синтаксиса, максимум скорости. Язык, на котором строят облачные сервисы и инструменты вроде Docker.",
    modules: [
      {
        title: "Первые шаги в Go",
        summary: "package, fmt и вывод.",
        lessons: [
          { title: "Первый код: fmt.Println", minutes: null, taskCount: 4 },
          { title: "Переменные и типы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "rust",
    level: "advanced",
    popularity: 4300,
    hours: 46,
    taskCount: 200,
    trackIds: ["backend", "devops", "embedded"],
    description:
      "Самый обсуждаемый язык последних лет: скорость C и безопасность памяти без сборщика мусора. Компилятор строг, но честен.",
    modules: [
      {
        title: "Первые шаги в Rust",
        summary: "cargo, println! и вывод.",
        lessons: [
          { title: "Первый код: println!", minutes: null, taskCount: 4 },
          { title: "Переменные и типы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "kotlin",
    level: "beginner",
    popularity: 4600,
    hours: 32,
    taskCount: 150,
    trackIds: ["mobile", "backend"],
    description:
      "Официальный язык Android: лаконичный, безопасный и современный. Идеален, если цель — приложения для телефонов.",
    modules: [
      {
        title: "Первые шаги в Kotlin",
        summary: "fun main и вывод.",
        lessons: [
          { title: "Первый код: println", minutes: null, taskCount: 4 },
          { title: "Переменные val и var", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "swift",
    level: "beginner",
    popularity: 4200,
    hours: 30,
    taskCount: 140,
    trackIds: ["mobile", "fullstack"],
    description:
      "Язык экосистемы Apple. Приятный синтаксис, живые playgrounds и результат на экране iPhone уже на старте.",
    modules: [
      {
        title: "Первые шаги в Swift",
        summary: "print, константы и типы.",
        lessons: [
          { title: "Первый код: print", minutes: null, taskCount: 4 },
          { title: "Переменные let и var", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "php",
    level: "beginner",
    popularity: 3500,
    hours: 26,
    taskCount: 120,
    trackIds: ["backend", "fullstack"],
    description:
      "До сих пор работает значительная часть веба: WordPress, Wikipedia, множество магазинов. Простой вход в серверную разработку.",
    modules: [
      {
        title: "Первые шаги в PHP",
        summary: "echo, переменные и формы.",
        lessons: [
          { title: "Первый код: echo", minutes: null, taskCount: 4 },
          { title: "Переменные", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "sql",
    level: "beginner",
    popularity: 6800,
    hours: 22,
    taskCount: 160,
    trackIds: ["dataengineer", "backend", "datascience"],
    description:
      "Язык данных, нужный почти каждой профессии: от аналитика до бэкендера. Пишете запрос — получаете выборку из таблицы.",
    modules: [
      {
        title: "Первые запросы",
        summary: "SELECT, WHERE и сортировка.",
        lessons: [
          { title: "Первый запрос: SELECT", minutes: null, taskCount: 5 },
          { title: "Фильтрация WHERE", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "dart",
    level: "beginner",
    popularity: 3900,
    hours: 30,
    taskCount: 130,
    trackIds: ["mobile", "fullstack"],
    description:
      "Один код — два приложения: Flutter собирает его сразу для iOS и Android. Популярный вход в мобильную разработку.",
    modules: [
      {
        title: "Первые шаги в Dart",
        summary: "main, print и переменные.",
        lessons: [
          { title: "Первый код: print", minutes: null, taskCount: 4 },
          { title: "Переменные и типы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "ruby",
    level: "beginner",
    popularity: 2400,
    hours: 24,
    taskCount: 110,
    trackIds: ["backend", "fullstack"],
    description:
      "Язык, созданный для удовольствия от кода. Rails до сих пор запускает стартапы, а читаемость Ruby — легендарная.",
    modules: [
      {
        title: "Первые шаги в Ruby",
        summary: "puts, переменные и методы.",
        lessons: [
          { title: "Первый код: puts", minutes: null, taskCount: 4 },
          { title: "Переменные", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "bash",
    level: "beginner",
    popularity: 3100,
    hours: 14,
    taskCount: 80,
    trackIds: ["devops", "cybersecurity", "dataengineer"],
    description:
      "Скрипты, которые экономят часы: автоматизация рутины прямо в терминале. Обязательный навык для DevOps.",
    modules: [
      {
        title: "Первые шаги в Bash",
        summary: "echo, переменные и запуск скриптов.",
        lessons: [
          { title: "Первый скрипт", minutes: null, taskCount: 4 },
          { title: "Переменные и аргументы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "r",
    level: "intermediate",
    popularity: 2200,
    hours: 24,
    taskCount: 100,
    trackIds: ["datascience", "dataengineer"],
    description:
      "Инструмент статистиков и аналитиков: сотни готовых методов и лучшая в мире визуализация данных.",
    modules: [
      {
        title: "Первые шаги в R",
        summary: "Векторы, print и графики.",
        lessons: [
          { title: "Первый код", minutes: null, taskCount: 4 },
          { title: "Векторы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "scala",
    level: "advanced",
    popularity: 1900,
    hours: 34,
    taskCount: 120,
    trackIds: ["dataengineer", "backend"],
    description:
      "Смесь ООП и функционального стиля. Используется в больших данных: Apache Spark написан именно на Scala.",
    modules: [
      {
        title: "Первые шаги в Scala",
        summary: "object, val и вывод.",
        lessons: [
          { title: "Первый код", minutes: null, taskCount: 4 },
          { title: "val, var и типы", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
  {
    id: "solidity",
    level: "advanced",
    popularity: 2700,
    hours: 28,
    taskCount: 110,
    trackIds: ["blockchain", "cybersecurity"],
    description:
      "Язык смарт-контрактов Ethereum. Ошибка здесь стоит дорого, поэтому учим писать код, которому можно доверять.",
    modules: [
      {
        title: "Первые шаги в Solidity",
        summary: "Контракт, версия и переменные состояния.",
        lessons: [
          { title: "Первый контракт", minutes: null, taskCount: 4 },
          { title: "Переменные состояния", minutes: null, taskCount: 6 },
        ],
      },
      { title: "Скоро", summary: "Модуль в разработке.", lessons: [] },
    ],
  },
];

export const courseById = (id: string): Course | undefined =>
  courses.find((course) => course.id === id);

export const totalLessons = (course: Course): number =>
  course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
