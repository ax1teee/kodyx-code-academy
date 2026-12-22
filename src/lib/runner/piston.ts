import type { RunOptions, CodeRunResult, TestOutcome } from "./types";
import { stringify } from "./types";

/**
 * Runner for languages the browser cannot execute: calls a Piston API
 * instance. The address comes from VITE_PISTON_URL; when it is not set the
 * runner reports itself unavailable and the UI degrades gracefully.
 */

const PISTON_URL = import.meta.env["VITE_PISTON_URL"] as string | undefined;

/** Piston runtime ids for the languages we can generate a harness for. */
const PISTON_LANGUAGES: Record<string, string> = {
  python: "python",
  javascript: "javascript",
  typescript: "typescript",
};

interface PistonResponse {
  run?: { stdout?: string; stderr?: string };
  message?: string;
}

function pythonHarness(code: string, functionName: string, tests: RunOptions["tests"]): string {
  const argsJson = JSON.stringify(tests.map((t) => t.args));
  return [
    "import json",
    `${"argsList"} = json.loads(${JSON.stringify(argsJson)})`,
    code,
    "",
    "_fn = None",
    `if "${functionName}" in dir():`,
    `    _fn = ${functionName}`,
    "if _fn is None:",
    `    raise SystemExit("Функция ${functionName} не найдена")`,
    "_out = []",
    "for _args in argsList:",
    "    _out.append(_fn(*_args))",
    "print(json.dumps(_out))",
  ].join("\n");
}

function jsHarness(code: string, functionName: string, tests: RunOptions["tests"]): string {
  const argsJson = JSON.stringify(tests.map((t) => t.args));
  return [
    `${"argsList"} = ${argsJson};`,
    code,
    "",
    `if (typeof ${functionName} !== "function") {`,
    `  console.log(JSON.stringify({ error: "Функция ${functionName} не найдена" }));`,
    "} else {",
    "  const out = argsList.map((args) => {",
    "    try { return stringifyValue(" + functionName + "(...args)); }",
    "    catch (e) { return { __error: String(e && e.message || e) }; }",
    "  });",
    "  console.log(JSON.stringify(out));",
    "}",
    "function stringifyValue(v) { try { return JSON.stringify(v) ?? String(v); } catch { return String(v); } }",
  ].join("\n");
}

/** Harness per language: user code + test loop printing a JSON array. */
function buildHarness(language: string, options: RunOptions): string | null {
  switch (language) {
    case "python":
      return pythonHarness(options.code, options.functionName, options.tests);
    case "javascript":
    case "typescript":
      return jsHarness(options.code, options.functionName, options.tests);
    default:
      return null;
  }
}

function compare(outputs: unknown[], options: RunOptions): TestOutcome[] {
  return options.tests.map((test, index) => {
    const raw = outputs[index];
    const record = raw as Record<string, unknown> | null;
    if (record !== null && typeof record === "object" && "__error" in record) {
      return {
        index,
        passed: false,
        expected: stringify(test.expected),
        got: String(record["__error"]),
        ms: 0,
      };
    }
    return {
      index,
      passed: stringify(raw) === stringify(test.expected),
      expected: stringify(test.expected),
      got: stringify(raw),
      ms: 0,
    };
  });
}

export const pistonRunner = {
  id: "piston",

  available: () => Boolean(PISTON_URL),

  async run(options: RunOptions): Promise<CodeRunResult> {
    const started = performance.now();
    const fail = (error: string): CodeRunResult => ({
      passed: false,
      results: [],
      executionMs: Math.round(performance.now() - started),
      error,
    });
    if (!PISTON_URL) return fail("Запуск для этого языка пока недоступен");

    const language = PISTON_LANGUAGES[options.language ?? ""] ?? "";
    const source = buildHarness(language, options);
    if (!language || !source) return fail("Запуск для этого языка пока недоступен");

    try {
      const response = await fetch(`${PISTON_URL.replace(/\/$/, "")}/api/v2/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          version: "*",
          files: [{ name: `main.${language === "python" ? "py" : "js"}`, content: source }],
          run_timeout: options.timeoutMs ?? 5000,
        }),
      });
      if (!response.ok) return fail("Сервер запуска кода недоступен");
      const data = (await response.json()) as PistonResponse;
      const stderr = data.run?.stderr?.trim();
      if (stderr) return fail(stderr.split("\n").slice(-1)[0] ?? stderr);
      const stdout = data.run?.stdout?.trim();
      const parsed = stdout ? (JSON.parse(stdout) as unknown) : null;
      if (!Array.isArray(parsed)) return fail("Не удалось получить результат запуска");
      const results = compare(parsed, options);
      return {
        passed: results.every((r) => r.passed),
        results,
        executionMs: Math.round(performance.now() - started),
        error: null,
      };
    } catch {
      return fail("Сервер запуска кода недоступен");
    }
  },
} satisfies import("./types").CodeRunner;
