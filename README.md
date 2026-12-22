# Kodyx — интерактивная платформа для обучения программированию

Интерактивные курсы, практика с автопроверкой кода, геймификация (XP, уровни, серии дней, достижения) и глобальный лидерборд. Стиль — «свечение и парение»: тёмная тема, aurora-фон, glass-карточки, Framer Motion.

## Стек

- **Vite + React + TanStack Start** (файловая маршрутизация), TypeScript strict
- **Tailwind CSS + shadcn/ui + Framer Motion**
- **Monaco Editor** (ленивая загрузка, выбор темы), собственный Markdown-рендер с подсветкой кода
- **Supabase** (Postgres + RLS, auth email/пароль, RPC `submit_solution` / `leaderboard`)
- **Zustand** для состояния, **Vitest** для тестов

## Запуск

```sh
npm install        # или bun install
npm run dev        # dev-сервер с превью
```

Переменные окружения (файл `.env`):

- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` — доступ к базе и авторизации (уже настроены в этом проекте).
- `VITE_PISTON_URL` — необязательно; адрес публичного экземпляра [Piston API](https://github.com/engineer-man/piston) для запуска языков, не исполняемых в браузере.

Схема базы данных применяется миграциями из `supabase/migrations/` (профили, решения, лайки, XP-журнал, каталог задач, RPC подсчёта оценки и лидерборда).

## Как добавить курс / урок / задачу

Контент живёт в `src/content/` и является типизированным — при опечатке сборка упадёт.

### 1. Курс — `src/content/courses.ts`

```ts
{
  id: "go",                 // уникальный slug
  language: "go",           // id из catalog-languages.ts
  title: "Go с нуля",
  description: "Основы языка Go.",
  level: "beginner",        // beginner | intermediate | advanced
  trackIds: ["backend"],    // id из tracks.ts
  popularity: 70,           // 0..100, влияет на сортировку в каталоге
  minutesPerLesson: 15,
  modules: [
    {
      id: "go-basics",
      title: "Основы",
      lessons: [
        { id: "go-hello", title: "Первая программа", minutes: 10 }, // minutes: null = «скоро будет»
      ],
    },
  ],
}
```

### 2. Текст урока — `src/content/lessons.ts`

Добавьте запись в `lessonBodies` с ключом = id урока. Markdown поддерживает заголовки, списки, цитаты и блоки кода с подсветкой:

````md
"lessonKey": `## Заголовок урока

Текст объяснения.

\`\`\`python
print("привет")
\`\`\`
`,
````

### 3. Задача — `src/content/practice-tasks.ts`

```ts
{
  id: "go-sum",
  language: "go",                 // какой CodeRunner использовать
  title: "Сумма списка",
  difficulty: "easy",             // easy | medium | hard
  xp: 10,                         // базовый XP
  statement: "Markdown-условие…",
  functionName: "sumList",        // что пишет ученик и что вызывают тесты
  starterCode: "…шаблон…",
  reference: "…эталонное решение…",
  tests: [{ args: [[1, 2, 3]], expected: 6 }],   // открытые тесты
  hints: ["Подсказка 1", "Подсказка 2", "Подсказка 3"],
  referenceNotes: {
    techniques: ["встроенная функция sum()"],
    timeComplexity: "O(n)",
    memoryComplexity: "O(1)",
  },
}
```

Для задач, проверяемых на сервере (языки вне браузера), тесты те же, но запуск идёт через Piston; скрытых тестов на текущий момент нет — кнопка «Отправить» прогоняет те же тесты и отправляет решение серверу для оценки и XP.

## Как подключить Piston

1. Поднимите свой экземпляр (`docker run -p 2000:2000 ghcr.io/engineer-man/piston`) или используйте публичный адрес (например `https://emkc.org/api/v2/piston`).
2. Добавьте в `.env`: `VITE_PISTON_URL=https://ваш-адрес`.
3. Перечислите поддерживаемые языки в `PISTON_LANGUAGES` в `src/lib/runner/piston.ts` и при необходимости добавьте harness в `buildHarness` (шаблон «код ученика + прогон тестов + печать JSON-результата»).

Без `VITE_PISTON_URL` кнопка «Запустить» для таких языков аккуратно сообщает «Запуск для этого языка пока недоступен», не ломая страницу.

## Как исполняется код (CodeRunner)

Абстрактный интерфейс `CodeRunner` в `src/lib/runner/`, фабрика `getCodeRunner(language)`:

- **JavaScript / TypeScript / HTML+CSS** — песочница в Web Worker (`js-worker.ts`): таймаут 5 с, изолированная область, тесты прогоняются в воркере.
- **Python** — Pyodide в браузере (`pyodide.ts`), ленивая загрузка с CDN при первом запуске.
- **Остальные языки** — Piston API (`piston.ts`), адрес из `.env`.

Оценка решения (0–100: корректность 60 + скорость 15 + краткость 15 − 3×подсказки) и начисление XP всегда считает сервер в RPC `submit_solution` (rate limit 10 отправок в минуту), браузерный расчёт используется только для гостевого превью.

## Структура проекта

```
src/
  components/      — переиспользуемые UI (layout/, practice/, effects/, ui/)
  content/         — курсы, уроки, задачи, языки, треки, локали (ru/en)
  features/        — крупные блоки страниц (landing/)
  lib/
    runner/        — абстракция CodeRunner: worker / pyodide / piston
    stores/        — zustand-сторы: auth, progress, solutions, theme, selection
    gamification.ts — уровни, XP-пороги, стрики, достижения
    solutions-feed.ts — лента решений и лайки
    highlight.ts   — подсветка кода для лекций
  routes/          — страницы: /, /catalog, /practice/$taskId, /profile, /leaderboard, /login
  test/            — Vitest: маршрутизация, логика оценки и XP
supabase/migrations/ — схема БД + RLS + RPC (submit_solution, leaderboard)
```

## Тесты и качество

```sh
bun run test       # Vitest: оценка, XP, уровни, стрики, маршрутизация
bun run build      # production-сборка
bun run lint       # ESLint
```

Безопасность: пользовательский код исполняется только в песочнице (Web Worker / Pyodide), оценка и XP серверные, RLS на всех таблицах, лайки — только после самостоятельного решения задачи (проверяется политикой БД), разметка рендерится без `dangerouslySetInnerHTML`.
