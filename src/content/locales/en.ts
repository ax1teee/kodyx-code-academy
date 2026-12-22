import type { Dictionary } from "./ru";

// English dictionary: kept in sync with ru.ts by the Dictionary type.
export const en: Dictionary = {
  meta: {
    title: "Kodyx — learn to code from scratch",
    description:
      "Kodyx is a platform for learning to code from scratch: short lessons, code right in the browser and a first project for your portfolio.",
  },
  nav: {
    home: "Kodyx — home",
    languages: "Languages",
    directions: "Tracks",
    how: "How it works",
    reviews: "Reviews",
    catalog: "Catalog",
    login: "Sign in",
    profile: "Profile",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
  },
  hero: {
    badge: "Code right in the browser — nothing to install",
    titleStart: "Learn to code",
    titleAccent: "from scratch",
    subtitle:
      "Short lessons, a live editor and clear hints. Pick a language, write code from the first minute and build your first project.",
    primaryCta: "Start for free",
    secondaryCta: "How it works",
    note: "The first lesson takes 5 minutes. No experience needed.",
  },
  demo: {
    label: "Code editor demo",
    output: "Output",
    pause: "Pause animation",
    play: "Play animation",
    ready: "done",
    typing: "typing…",
  },
  languages: {
    eyebrow: "Step one",
    title: "Pick a language",
    subtitle:
      "Not sure where to start? Any of these works for a beginner — we guide you from the first line.",
    selected: "Selected",
    taglines: {
      python: "Easy start, data and AI",
      javascript: "Websites and interfaces",
      typescript: "Reliable code for big projects",
      go: "Fast servers and services",
      rust: "Speed and safety",
      kotlin: "Android apps",
      swift: "Apps for iPhone and Mac",
      cpp: "Games and high performance",
    },
  },
  directions: {
    eyebrow: "Step two",
    title: "Pick a track",
    subtitle: "Tell us what you want to build and we will assemble a route of topics and projects.",
    selected: "Selected",
    items: {
      web: {
        title: "Web development",
        description: "Sites and web apps that open in any browser.",
      },
      mobile: {
        title: "Mobile apps",
        description: "Apps for iOS and Android — from idea to phone screen.",
      },
      data: { title: "Data & AI", description: "Data analysis, neural networks and automation." },
      games: {
        title: "Game development",
        description: "Mechanics, graphics and logic — from arcades to 3D.",
      },
      backend: {
        title: "Backend",
        description: "Servers, databases and everything under the hood.",
      },
      devops: { title: "DevOps", description: "Automation, clouds and reliable services." },
    },
  },
  how: {
    eyebrow: "Process",
    title: "How it works",
    subtitle: "Four steps from “never wrote code” to your own project.",
    steps: [
      {
        title: "Pick a route",
        text: "A language and a track are enough for us to build your personal plan.",
      },
      {
        title: "Take short lessons",
        text: "5–10 minutes each: a bit of theory, then practice right away.",
      },
      {
        title: "Code in the browser",
        text: "The editor checks your solution instantly and hints when something is off.",
      },
      {
        title: "Build a project",
        text: "Every module ends with a real project for your portfolio.",
      },
    ],
  },
  stats: {
    title: "Kodyx in numbers",
    items: {
      students: "students already learning",
      lessons: "interactive lessons",
      languages: "programming languages",
      completion: "reach their first project",
    },
  },
  reviews: {
    eyebrow: "Reviews",
    title: "People who started from zero",
    subtitle: "Stories from students who had never written a line of code.",
    items: [
      {
        quote:
          "I thought programming was hard and boring. Ten minutes in, my first program was running.",
        name: "Alina Morozova",
        role: "Designer, learning JavaScript",
      },
      {
        quote:
          "Lessons are short, so I study on the subway. In two months I built a Telegram bot for my team.",
        name: "Timur Gareev",
        role: "Manager, learning Python",
      },
      {
        quote:
          "I love that code is checked instantly. Nothing to install, no guessing where the bug is.",
        name: "Sonya Belova",
        role: "Student, learning Python",
      },
      {
        quote:
          "I kept dropping video courses. Here you write code from minute one — it pulls you in like a game.",
        name: "Igor Vlasov",
        role: "Engineer, learning Go",
      },
      {
        quote:
          "I picked the Mobile apps track and got a clear plan. I no longer wonder what to learn next.",
        name: "Daria Kim",
        role: "Marketer, learning Swift",
      },
      {
        quote:
          "My son is 14 and studies on his own. He recently showed us his first game — we are so proud.",
        name: "Oleg Nazarov",
        role: "Student's dad",
      },
    ],
  },
  cta: {
    title: "Your first line of code — today",
    subtitle: "Start for free. All you need is a browser and five minutes.",
    button: "Start for free",
    buttonWith: "Start with {language}",
    chosen: "Your choice",
  },
  catalog: {
    metaTitle: "Course catalog — Kodyx",
    metaDescription:
      "20 programming languages and 11 career tracks: pick a course by level, time and popularity.",
    title: "Course catalog",
    subtitle:
      "20 languages and 11 career tracks. Filter by your goals — and start with the first lesson.",
    searchPlaceholder: "Find a language or track…",
    language: "Language",
    direction: "Track",
    level: "Level",
    sort: "Sort",
    allLanguages: "All languages",
    allDirections: "All tracks",
    allLevels: "Any level",
    sortPopularity: "Most popular",
    sortTime: "Quickest first",
    sortAz: "Alphabetical",
    levels: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
    tracks: {
      frontend: "Frontend",
      backend: "Backend",
      fullstack: "Fullstack",
      mobile: "Mobile",
      datascience: "Data Science / ML",
      dataengineer: "Data Engineer",
      gamedev: "Game development",
      devops: "DevOps",
      cybersecurity: "Cybersecurity",
      embedded: "Embedded",
      blockchain: "Blockchain",
    },
    found: "Courses found: {count}",
    emptyTitle: "Nothing found",
    emptyText: "Try removing some filters or changing the query.",
    reset: "Reset filters",
    tasksLabel: "Tasks in course",
    hoursLabel: "Hours",
    modulesLabel: "Modules",
    open: "Open course",
  },
  course: {
    backToCatalog: "All courses",
    about: "About the course",
    program: "Course program",
    duration: "Duration",
    tasks: "Tasks",
    level: "Level",
    tracksLabel: "Tracks",
    progress: "Your progress",
    progressOf: "{done} of {total} lessons",
    minutesShort: "min",
    comingSoon: "Lecture coming soon",
    comingSoonText:
      "We are writing this lecture. Meanwhile, study the open lessons — the rest will appear in this module.",
    tasksShort: "tasks",
    continue: "Continue learning",
    start: "Start learning",
    practice: "Practice",
    practiceIntro: "Tasks for this language — solve them after the lectures.",
    practiceEmpty: "Tasks for this language are coming soon.",
    solve: "Solve",
  },
  footer: {
    tagline: "Coding from scratch — simple and beautiful.",
    rights: "All rights reserved.",
  },
  login: {
    metaTitle: "Sign in — Kodyx",
    metaDescription: "Sign in to your Kodyx account.",
    title: "Sign-in is coming soon",
    text: "We are preparing a personal account with progress and saved lessons. Meanwhile, see how learning works.",
    back: "Back to home",
  },
  notFound: {
    title: "Page not found",
    text: "This page does not exist or has moved.",
    home: "Back to home",
  },
  error: {
    title: "This page didn't load",
    text: "Something went wrong. Try refreshing or head back home.",
    retry: "Try again",
    home: "Back to home",
  },
};
