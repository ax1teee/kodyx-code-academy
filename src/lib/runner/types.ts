/**
 * Abstract code-execution interface. The practice page talks only to
 * `getCodeRunner(language)`; each backend handles its own sandboxing.
 */
import type { TaskTest } from "@/content/practice-tasks";

export interface RunOptions {
  /** Task language id ("python", "javascript", "htmlcss", ...). */
  language: string;
  functionName: string;
  code: string;
  tests: TaskTest[];
  timeoutMs?: number;
}

export interface TestOutcome {
  index: number;
  passed: boolean;
  expected: string;
  got: string;
  ms: number;
}

export interface CodeRunResult {
  passed: boolean;
  results: TestOutcome[];
  executionMs: number;
  error: string | null;
}

export interface CodeRunner {
  readonly id: string;
  /** Whether this runner is usable in the current environment. */
  available: () => boolean;
  run: (options: RunOptions) => Promise<CodeRunResult>;
}

function stringify(value: unknown): string {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

const MAX_TIMEOUT_MS = 5000;

export { MAX_TIMEOUT_MS, stringify };
