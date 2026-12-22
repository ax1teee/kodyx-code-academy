import { Check, Clock, X } from "lucide-react";
import { motion } from "framer-motion";

import type { CodeRunResult } from "@/lib/runner";
import { cn } from "@/lib/utils";

/** Per-test results: pass/fail, got vs expected, error, execution time. */
export function TestResults({ result }: { result: CodeRunResult }) {
  if (result.error) {
    return (
      <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
        <p className="font-medium text-destructive">Ошибка выполнения</p>
        <pre className="mt-2 overflow-x-auto font-mono text-xs whitespace-pre-wrap">
          {result.error}
        </pre>
      </div>
    );
  }
  if (result.results.length === 0) return null;
  return (
    <div className="space-y-2">
      {result.results.map((test) => (
        <motion.div
          key={test.index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: test.index * 0.04, duration: 0.3 }}
          className={cn(
            "rounded-xl border p-3 text-sm",
            test.passed ? "border-brand/40 bg-brand/5" : "border-destructive/40 bg-destructive/5",
          )}
        >
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full",
                test.passed ? "bg-brand/20 text-brand" : "bg-destructive/20 text-destructive",
              )}
            >
              {test.passed ? (
                <Check className="size-3" strokeWidth={3} />
              ) : (
                <X className="size-3" strokeWidth={3} />
              )}
            </span>
            <span className="font-medium">Тест {test.index + 1}</span>
            <span className="ml-auto inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
              <Clock className="size-3" />
              {test.ms} мс
            </span>
          </div>
          {!test.passed && (
            <div className="mt-2 grid gap-1 font-mono text-xs">
              <span className="text-muted-foreground">
                Ожидалось: <span className="text-brand">{test.expected}</span>
              </span>
              <span className="text-muted-foreground">
                Получено: <span className="text-destructive">{test.got}</span>
              </span>
            </div>
          )}
        </motion.div>
      ))}
      <p className="text-xs text-muted-foreground">
        Всего: {result.results.filter((r) => r.passed).length} из {result.results.length} тестов ·{" "}
        {result.executionMs} мс
      </p>
    </div>
  );
}
