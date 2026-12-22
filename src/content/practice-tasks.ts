/**
 * Practice tasks. Tests run in the browser against the user's code.
 * A task belongs to one language and carries a reference solution used
 * for the split-view comparison and the solution score.
 */
export interface TaskTest {
  /** Arguments passed to the user's function. */
  args: unknown[];
  expected: unknown;
}

export interface PracticeTask {
  id: string;
  language: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  xp: number;
  statement: string;
  /** Function signature the user must implement. */
  functionName: string;
  starterCode: string;
  reference: string;
  tests: TaskTest[];
  hints: string[];
  /** Why the reference is better: techniques, complexity notes. */
  referenceNotes: {
    techniques: string[];
    timeComplexity: string;
    memoryComplexity: string;
  };
}

export const practiceTasks: PracticeTask[] = [
  {
    id: "python-sum",
    language: "python",
    title: "Сумма списка",
    difficulty: "easy",
    xp: 10,
    statement:
      "Напишите функцию `sum_list(numbers)`, которая возвращает сумму всех чисел в списке. Пустой список даёт 0.",
    functionName: "sum_list",
    starterCode: "def sum_list(numbers):\n    # напишите ваш код здесь\n    pass\n",
    reference: "def sum_list(numbers):\n    return sum(numbers)\n",
    tests: [
      { args: [[1, 2, 3]], expected: 6 },
      { args: [[]], expected: 0 },
      { args: [[-5, 5, 10]], expected: 10 },
      { args: [[7]], expected: 7 },
    ],
    hints: [
      "В Python есть встроенная функция для суммы — она принимает список целиком.",
      "sum(numbers) складывает всё самостоятельно, цикл не нужен.",
    ],
    referenceNotes: {
      techniques: ["встроенная функция sum()", "отсутствие лишних переменных"],
      timeComplexity: "O(n)",
      memoryComplexity: "O(1)",
    },
  },
  {
    id: "python-fizzbuzz",
    language: "python",
    title: "Физзбазз",
    difficulty: "easy",
    xp: 15,
    statement:
      "Напишите функцию `fizzbuzz(n)`, которая для каждого числа от 1 до n возвращает: «Fizz» для кратных 3, «Buzz» для кратных 5, «FizzBuzz» для кратных 15, иначе — само число. Результат — список строк и чисел.",
    functionName: "fizzbuzz",
    starterCode: "def fizzbuzz(n):\n    # напишите ваш код здесь\n    pass\n",
    reference:
      'def fizzbuzz(n):\n    return ["FizzBuzz" if x % 15 == 0 else "Fizz" if x % 3 == 0 else "Buzz" if x % 5 == 0 else x for x in range(1, n + 1)]\n',
    tests: [
      { args: [5], expected: [1, 2, "Fizz", 4, "Buzz"] },
      { args: [3], expected: [1, 2, "Fizz"] },
      {
        args: [15],
        expected: [
          1,
          2,
          "Fizz",
          4,
          "Buzz",
          "Fizz",
          7,
          8,
          "Fizz",
          "Buzz",
          11,
          "Fizz",
          13,
          14,
          "FizzBuzz",
        ],
      },
      { args: [1], expected: [1] },
    ],
    hints: [
      "Проверяйте кратность 15 первой — иначе Fizz перехватит и FizzBuzz.",
      "Кратность проверяется остатком: x % 3 == 0.",
      "Тернарный оператор «значение if условие else значение» позволяет собрать список одной строкой в list comprehension.",
    ],
    referenceNotes: {
      techniques: ["list comprehension", "тернарные выражения", "порядок проверки условий"],
      timeComplexity: "O(n)",
      memoryComplexity: "O(n)",
    },
  },
  {
    id: "python-palindrome",
    language: "python",
    title: "Палиндром",
    difficulty: "medium",
    xp: 25,
    statement:
      "Напишите функцию `is_palindrome(word)`, которая возвращает True, если слово читается одинаково в обе стороны, и False иначе. Регистр не важен.",
    functionName: "is_palindrome",
    starterCode: "def is_palindrome(word):\n    # напишите ваш код здесь\n    pass\n",
    reference: "def is_palindrome(word):\n    word = word.lower()\n    return word == word[::-1]\n",
    tests: [
      { args: ["шалаш"], expected: true },
      { args: ["Аня"], expected: false },
      { args: ["Шалаш"], expected: true },
      { args: ["а"], expected: true },
    ],
    hints: [
      "Приведите слово к нижнему регистру до сравнения.",
      "Срез word[::-1] переворачивает строку.",
    ],
    referenceNotes: {
      techniques: [
        "срез строки с отрицательным шагом",
        "сравнение строки с её перевёрнутой копией",
      ],
      timeComplexity: "O(n)",
      memoryComplexity: "O(n)",
    },
  },
  {
    id: "js-two-sum",
    language: "javascript",
    title: "Сумма двух",
    difficulty: "medium",
    xp: 30,
    statement:
      "Напишите функцию `twoSum(numbers, target)`, которая возвращает индексы двух чисел, дающих в сумме target, или null, если такой пары нет.",
    functionName: "twoSum",
    starterCode:
      "function twoSum(numbers, target) {\n  // напишите ваш код здесь\n  return null;\n}\n",
    reference:
      "function twoSum(numbers, target) {\n  const seen = new Map();\n  for (let i = 0; i < numbers.length; i++) {\n    const need = target - numbers[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(numbers[i], i);\n  }\n  return null;\n}\n",
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[1, 2, 3], 10], expected: null },
      { args: [[5, 5], 10], expected: [0, 1] },
    ],
    hints: [
      "Наивное решение — два вложенных цикла. Оно работает, но медленнее.",
      "Храните уже виденные числа в Map: «число → индекс».",
      "Для текущего числа достаточно проверить, есть ли в Map его «пара» — target - число.",
    ],
    referenceNotes: {
      techniques: ["Map как кэш виденных значений", "один проход вместо вложенных циклов"],
      timeComplexity: "O(n) вместо O(n²) у наивного решения",
      memoryComplexity: "O(n)",
    },
  },
  {
    id: "js-capitalize",
    language: "javascript",
    title: "Первая заглавная",
    difficulty: "easy",
    xp: 10,
    statement:
      "Напишите функцию `capitalize(word)`, которая возвращает то же слово, но с первой буквой в верхнем регистре. Остальные буквы — в нижнем.",
    functionName: "capitalize",
    starterCode: "function capitalize(word) {\n  // напишите ваш код здесь\n  return word;\n}\n",
    reference:
      "function capitalize(word) {\n  return word[0].toUpperCase() + word.slice(1).toLowerCase();\n}\n",
    tests: [
      { args: ["hello"], expected: "Hello" },
      { args: ["HELLO"], expected: "Hello" },
      { args: ["hELLO"], expected: "Hello" },
      { args: ["h"], expected: "H" },
    ],
    hints: [
      "Разбейте задачу: первая буква отдельно, остальное отдельно.",
      "slice(1) возвращает строку без первого символа.",
    ],
    referenceNotes: {
      techniques: ["шаблон «первый символ + остаток»", "методы toUpperCase / toLowerCase / slice"],
      timeComplexity: "O(n)",
      memoryComplexity: "O(n)",
    },
  },
  {
    id: "js-chunk",
    language: "javascript",
    title: "Разбивка на части",
    difficulty: "hard",
    xp: 40,
    statement:
      "Напишите функцию `chunk(items, size)`, которая разбивает массив на подмассивы длиной не более size. Последний кусок может быть короче.",
    functionName: "chunk",
    starterCode: "function chunk(items, size) {\n  // напишите ваш код здесь\n  return [];\n}\n",
    reference:
      "function chunk(items, size) {\n  return Array.from(\n    { length: Math.ceil(items.length / size) },\n    (_, i) => items.slice(i * size, (i + 1) * size)\n  );\n}\n",
    tests: [
      { args: [[1, 2, 3, 4, 5], 2], expected: [[1, 2], [3, 4], [5]] },
      { args: [[1, 2, 3], 1], expected: [[1], [2], [3]] },
      { args: [[], 3], expected: [] },
      {
        args: [[1, 2, 3, 4, 5, 6], 3],
        expected: [
          [1, 2, 3],
          [4, 5, 6],
        ],
      },
    ],
    hints: [
      "Число кусков — Math.ceil(длина / size).",
      "slice(a, b) вырезает диапазон и не меняет исходный массив.",
      "Array.from({ length: n }, fn) создаёт массив из n элементов, полученных вызовом fn.",
    ],
    referenceNotes: {
      techniques: ["Array.from с функцией-наполнителем", "математика нарезки без цикла состояний"],
      timeComplexity: "O(n)",
      memoryComplexity: "O(n)",
    },
  },
  {
    id: "htmlcss-fizzdom",
    language: "htmlcss",
    title: "Разметка карточки",
    difficulty: "easy",
    xp: 15,
    statement:
      "В этом задании вы собираете HTML-разметку в виде строки. Напишите функцию `cardHtml(title, text)`, которая возвращает разметку карточки: заголовок в теге `<h2>` и текст в `<p>`.",
    functionName: "cardHtml",
    starterCode: "function cardHtml(title, text) {\n  // напишите ваш код здесь\n  return '';\n}\n",
    reference: "function cardHtml(title, text) {\n  return `<h2>${title}</h2><p>${text}</p>`;\n}\n",
    tests: [
      { args: ["Заголовок", "Текст"], expected: "<h2>Заголовок</h2><p>Текст</p>" },
      { args: ["A", "B"], expected: "<h2>A</h2><p>B</p>" },
      { args: ["", ""], expected: "<h2></h2><p></p>" },
    ],
    hints: [
      "Соберите строку из тегов и значений аргументов.",
      "Шаблонная строка с ${...} склеит всё аккуратнее, чем плюсы.",
    ],
    referenceNotes: {
      techniques: [
        "шаблонные строки для сборки разметки",
        "читаемая структура «тег вокруг значения»",
      ],
      timeComplexity: "O(n)",
      memoryComplexity: "O(n)",
    },
  },
];

export const tasksForLanguage = (language: string): PracticeTask[] =>
  practiceTasks.filter((task) => task.language === language);

export const taskById = (id: string): PracticeTask | undefined =>
  practiceTasks.find((task) => task.id === id);
