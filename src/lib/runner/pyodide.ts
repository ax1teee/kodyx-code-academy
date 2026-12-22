import type { RunOptions, CodeRunResult, TestOutcome } from "./types";
import { stringify } from "./types";

/**
 * Pyodide-in-the-browser runner for Python tasks.
 * Pyodide loads lazily from CDN on first use and is cached for later calls.
 */

const PYODIDE_VERSION = "0.26.4";
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/pyodide.js`;

let loadPromise: Promise<PyodideApi> | null = null;

interface PyodideApi {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: Map<string, unknown>;
}

async function loadPyodide(): Promise<PyodideApi> {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = PYODIDE_URL;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Не удалось загрузить интерпретатор Python"));
      document.head.appendChild(script);
    });
    const factory = (
      window as unknown as { loadPyodide: (opts: { indexURL: string }) => Promise<PyodideApi> }
    ).loadPyodide;
    if (typeof factory !== "function") throw new Error("Pyodide недоступен");
    return factory({ indexURL: `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/` });
  })();
  return loadPromise;
}

export const pyodideRunner = {
  id: "pyodide",

  available: () => typeof window !== "undefined",

  async run(options: RunOptions): Promise<CodeRunResult> {
    const started = performance.now();
    try {
      const pyodide = await loadPyodide();
      await pyodide.runPythonAsync(options.code);
      const fn = pyodide.globals.get(options.functionName);
      if (typeof fn !== "function") {
        return {
          passed: false,
          results: [],
          executionMs: Math.round(performance.now() - started),
          error: `Функция ${options.functionName} не найдена`,
        };
      }
      const results: TestOutcome[] = options.tests.map((test, index) => {
        const testStart = performance.now();
        try {
          const got = fn(...test.args);
          return {
            index,
            passed: stringify(got) === stringify(test.expected),
            expected: stringify(test.expected),
            got: stringify(got),
            ms: Math.round(performance.now() - testStart),
          };
        } catch (error) {
          return {
            index,
            passed: false,
            expected: stringify(test.expected),
            got: error instanceof Error ? error.message : String(error),
            ms: Math.round(performance.now() - testStart),
          };
        }
      });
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
        error: error instanceof Error ? error.message : "Ошибка запуска Python",
      };
    }
  },
} satisfies import("./types").CodeRunner;
