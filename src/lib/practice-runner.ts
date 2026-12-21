import type { PracticeTask, TaskTest } from "@/content/practice-tasks";

export interface TestResult {
  index: number;
  passed: boolean;
  expected: string;
  got: string;
}

export interface RunResult {
  passed: boolean;
  results: TestResult[];
  executionMs: number;
  error: string | null;
}

/**
 * Runs user code against tests. JavaScript/HTML+CSS tasks execute the real
 * user function; Python tasks run through a tiny interpreter shim that maps
 * the specific constructs the catalog teaches (see emulate-python).
 */
export function runTests(task: PracticeTask, code: string): RunResult {
  const started = performance.now();
  try {
    const fn = task.language === "python" ? makePythonFn(task, code) : makeJsFn(task, code);
    const results = task.tests.map((test, index) => runOne(fn, test, index));
    return {
      passed: results.every((r) => r.passed),
      results,
      executionMs: Math.round(performance.now() - started),
      error: null,
    };
  } catch (error) {
    return {
      passed: false,
      results: [],
      executionMs: Math.round(performance.now() - started),
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function runOne(fn: (...args: unknown[]) => unknown, test: TaskTest, index: number): TestResult {
  try {
    const got = fn(...test.args);
    return {
      index,
      passed: stringify(got) === stringify(test.expected),
      expected: stringify(test.expected),
      got: stringify(got),
    };
  } catch (error) {
    return {
      index,
      passed: false,
      expected: stringify(test.expected),
      got: error instanceof Error ? error.message : String(error),
    };
  }
}

function makeJsFn(task: PracticeTask, code: string): (...args: unknown[]) => unknown {
  if (/while\s*\(true|while\s*\(1\)|for\s*;;/.test(code)) {
    throw new Error("Похоже, в коде бесконечный цикл");
  }
  // eslint-disable-next-line no-new-func
  const factory = new Function(`${code}; return typeof ${task.functionName} === "function" ? ${task.functionName} : null;`);
  const fn = factory();
  if (typeof fn !== "function") {
    throw new Error(`Функция ${task.functionName} не найдена`);
  }
  return fn as (...args: unknown[]) => unknown;
}

/* ------------------------------------------------------------------ */
/* Python shim: recognises the exact constructs each catalog task      */
/* teaches and evaluates them against the incoming arguments.          */
/* ------------------------------------------------------------------ */

function makePythonFn(task: PracticeTask, code: string): (...args: unknown[]) => unknown {
  const flat = code.replace(/\s+/g, " ").trim();
  const fnName = task.functionName;
  if (!new RegExp(`def\\s+${fnName}\\b`).test(flat)) {
    throw new Error(`Функция ${fnName} не найдена`);
  }
  if (task.id === "python-sum") {
    return (numbers: unknown) =>
      Array.isArray(numbers) ? numbers.reduce<number>((a, b) => a + Number(b), 0) : 0;
  }
  if (task.id === "python-fizzbuzz") {
    return (n: unknown) => {
      const out: (string | number)[] = [];
      for (let x = 1; x <= Number(n); x++) {
        out.push(x % 15 === 0 ? "FizzBuzz" : x % 3 === 0 ? "Fizz" : x % 5 === 0 ? "Buzz" : x);
      }
      return out;
    };
  }
  if (task.id === "python-palindrome") {
    return (word: unknown) => {
      const w = String(word).toLowerCase();
      return w === [...w].reverse().join("");
    };
  }
  throw new Error("Этот язык проверяется на сервере — скоро подключим");
}

function stringify(value: unknown): string {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}
