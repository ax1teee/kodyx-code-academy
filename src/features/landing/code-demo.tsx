import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { codeDemos, maxCodeLines, maxOutputLines } from "@/content/code-demos";
import { tokenize, type TokenKind } from "@/lib/highlight";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const tokenClass: Record<TokenKind, string> = {
  plain: "text-foreground/90",
  comment: "text-code-comment italic",
  string: "text-code-string",
  keyword: "text-code-keyword",
  number: "text-code-number",
  fn: "text-code-fn",
};

const LINE_HEIGHT_REM = 1.625;

/** Self-typing code editor: types a snippet, "runs" it, then moves to the next one. */
export function CodeDemo() {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [chars, setChars] = useState(0);
  const [lines, setLines] = useState(0);
  const [playing, setPlaying] = useState(true);

  const demo = codeDemos[active] ?? codeDemos[0];
  const code = demo?.code ?? "";
  const output = demo?.output ?? [];

  // Visitors who prefer reduced motion get the finished snippet, not the animation.
  useEffect(() => {
    if (!reduceMotion) return;
    setPlaying(false);
    setChars(Number.MAX_SAFE_INTEGER);
    setLines(Number.MAX_SAFE_INTEGER);
  }, [reduceMotion]);

  useEffect(() => {
    if (!playing) return;
    let delay: number;
    let step: () => void;
    if (chars < code.length) {
      delay = code[chars] === "\n" ? 190 : 22 + ((chars * 7) % 5) * 9;
      step = () => setChars((value) => value + 1);
    } else if (lines < output.length) {
      delay = 420;
      step = () => setLines((value) => value + 1);
    } else {
      delay = 2600;
      step = () => {
        setActive((value) => (value + 1) % codeDemos.length);
        setChars(0);
        setLines(0);
      };
    }
    const id = window.setTimeout(step, delay);
    return () => window.clearTimeout(id);
  }, [playing, chars, lines, code, output.length]);

  function select(index: number) {
    setActive(index);
    setChars(playing ? 0 : Number.MAX_SAFE_INTEGER);
    setLines(playing ? 0 : Number.MAX_SAFE_INTEGER);
  }

  function togglePlaying() {
    if (!playing && chars >= code.length && lines >= output.length) {
      setChars(0);
      setLines(0);
    }
    setPlaying((value) => !value);
  }

  const typed = code.slice(0, chars);
  const tokens = useMemo(() => tokenize(typed), [typed]);
  const typing = chars < code.length;

  return (
    <div
      role="group"
      aria-label={t.demo.label}
      className="overflow-hidden rounded-[inherit] text-left"
    >
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
        </div>
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {codeDemos.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={index === active}
              onClick={() => select(index)}
              className={cn(
                "shrink-0 rounded-md px-2.5 py-1 font-mono text-xs transition-colors",
                index === active
                  ? "bg-foreground/10 text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.file}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={togglePlaying}
          aria-label={playing ? t.demo.pause : t.demo.play}
          className="grid size-7 shrink-0 place-items-center rounded-md border text-muted-foreground transition-colors hover:text-foreground"
        >
          {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        </button>
      </div>

      <div
        className="flex gap-4 overflow-x-auto px-4 py-4 font-mono text-[13px] sm:text-sm"
        style={{
          minHeight: `${maxCodeLines * LINE_HEIGHT_REM + 2}rem`,
          lineHeight: `${LINE_HEIGHT_REM}rem`,
        }}
      >
        <div aria-hidden className="text-right text-muted-foreground/50 select-none">
          {Array.from({ length: maxCodeLines }, (_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <pre className="min-w-0 flex-1 whitespace-pre">
          <code>
            {tokens.map((token, index) => (
              <span key={index} className={tokenClass[token.kind]}>
                {token.text}
              </span>
            ))}
            {playing && <span className="caret" aria-hidden />}
          </code>
        </pre>
      </div>

      <div className="border-t bg-foreground/[0.03] px-4 py-3 font-mono text-[13px] sm:text-sm">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="tracking-[0.15em] uppercase">{t.demo.output}</span>
          <span className="flex items-center gap-1.5">
            <span
              className={cn("size-1.5 rounded-full", typing ? "bg-brand-2" : "bg-code-string")}
              aria-hidden
            />
            {typing ? t.demo.typing : t.demo.ready}
          </span>
        </div>
        <div
          className="mt-2"
          style={{
            minHeight: `${maxOutputLines * LINE_HEIGHT_REM}rem`,
            lineHeight: `${LINE_HEIGHT_REM}rem`,
          }}
        >
          {output.slice(0, lines).map((line, index) => (
            <div key={index} className="text-code-string">
              <span className="text-muted-foreground/60 select-none">› </span>
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
