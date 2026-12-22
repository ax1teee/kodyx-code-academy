import type { RunOptions, CodeRunResult, TestOutcome } from "./types";
import { stringify } from "./types";

const WORKER_SOURCE = `
self.onmessage = (event) => {
  const { code, functionName, tests } = event.data;
  let fn;
  try {
    const factory = new Function(code + "; return typeof " + functionName + " === 'function' ? " + functionName + " : null;");
    fn = factory();
    if (typeof fn !== "function") {
      self.postMessage({ error: "Функция " + functionName + " не найдена" });
      return;
    }
  } catch (error) {
    self.postMessage({ error: String(error && error.message || error) });
    return;
  }
  const results = tests.map((test, index) => {
    const started = Date.now();
    try {
      const got = fn(...test.args);
      return {
        index,
        passed: stringify(got) === stringify(test.expected),
        expected: stringify(test.expected),
        got: stringify(got),
        ms: Date.now() - started,
      };
    } catch (error) {
      return {
        index,
        passed: false,
        expected: stringify(test.expected),
        got: String(error && error.message || error),
        ms: Date.now() - started,
      };
    }
  });
  self.postMessage({ results });
};
function stringify(value) {
  try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
}
`;

function makeWorker(timeoutMs: number): Worker {
  const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);
  URL.revokeObjectURL(url);
  const timer = setTimeout(() => worker.terminate(), timeoutMs);
  worker.addEventListener("message", () => clearTimeout(timer), { once: true });
  return worker;
}

export const jsWorkerRunner = {
  id: "js-worker",

  available: () => typeof Worker !== "undefined",

  async run(options: RunOptions): Promise<CodeRunResult> {
    const timeoutMs = options.timeoutMs ?? 5000;
    const started = performance.now();
    return new Promise((resolve) => {
      const worker = makeWorker(timeoutMs);
      const timer = setTimeout(() => {
        worker.terminate();
        resolve({
          passed: false,
          results: [],
          executionMs: Math.round(performance.now() - started),
          error: "Превышено время выполнения (лимит 5 секунд)",
        });
      }, timeoutMs);

      worker.onmessage = (event: MessageEvent) => {
        clearTimeout(timer);
        worker.terminate();
        const data = event.data as { results?: TestOutcome[]; error?: string };
        resolve({
          passed: Boolean(
            data.results && data.results.length > 0 && data.results.every((r) => r.passed),
          ),
          results: data.results ?? [],
          executionMs: Math.round(performance.now() - started),
          error: data.error ?? null,
        });
      };

      worker.onerror = (event) => {
        clearTimeout(timer);
        worker.terminate();
        resolve({
          passed: false,
          results: [],
          executionMs: Math.round(performance.now() - started),
          error: event.message || "Ошибка в коде",
        });
      };

      worker.postMessage({
        code: options.code,
        functionName: options.functionName,
        tests: options.tests,
      });
    });
  },
} satisfies import("./types").CodeRunner;

export { stringify };
