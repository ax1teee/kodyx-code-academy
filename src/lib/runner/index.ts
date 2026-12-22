import type { CodeRunner } from "./types";
import { jsWorkerRunner } from "./js-worker";
import { pyodideRunner } from "./pyodide";
import { pistonRunner } from "./piston";

/**
 * Languages that execute as JavaScript in the sandboxed Web Worker
 * (htmlcss tasks are string-building functions written in JS).
 */
const JS_LANGUAGES = new Set(["javascript", "typescript", "htmlcss"]);

/**
 * Picks the execution backend for a language:
 * - JavaScript/TypeScript/HTML+CSS -> sandboxed Web Worker (always available);
 * - Python -> Pyodide in the browser;
 * - everything else -> Piston API (unavailable unless VITE_PISTON_URL is set).
 */
export function getCodeRunner(language: string): CodeRunner {
  if (JS_LANGUAGES.has(language) && jsWorkerRunner.available()) return jsWorkerRunner;
  if (language === "python" && pyodideRunner.available()) return pyodideRunner;
  return pistonRunner;
}

export type { CodeRunner, RunOptions, CodeRunResult, TestOutcome } from "./types";
export { MAX_TIMEOUT_MS } from "./types";
