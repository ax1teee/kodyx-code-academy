import { Fragment, type ReactNode } from "react";

import { tokenize, type Token, type TokenKind } from "@/lib/highlight";

const FENCE_RE = /^```(\w*)\n([\s\S]*?)```$/;
const HEADING_RE = /^(#{1,4})\s+(.*)$/;
const QUOTE_RE = /^>\s+(.*)$/;
const LIST_ITEM_RE = /^[-*]\s+(.*)$/;
const ORDERED_ITEM_RE = /^\d+\.\s+(.*)$/;

/** Inline: **bold**, *italic*, `code`. Text between markers is safe React text. */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(re)) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${index++}`;
    if (match[1] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {match[1]}
        </strong>,
      );
    } else if (match[2] !== undefined) {
      nodes.push(<em key={key}>{match[2]}</em>);
    } else {
      nodes.push(
        <code
          key={key}
          className="rounded-md border bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
        >
          {match[3]}
        </code>,
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: "",
  comment: "text-code-comment italic",
  string: "text-code-string",
  keyword: "text-code-keyword",
  number: "text-code-number",
  fn: "text-code-fn",
};

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const tokens: Token[] = tokenize(code);
  return (
    <pre className="overflow-x-auto rounded-xl border bg-[oklch(0.2_0.02_285)] p-4 font-mono text-[13px] leading-relaxed">
      <code>
        {tokens.map((token, index) => (
          <span key={index} className={TOKEN_CLASS[token.kind]}>
            {token.text}
          </span>
        ))}
        {lang ? null : null}
      </code>
    </pre>
  );
}

/** Minimal Markdown for lesson bodies: headings, quotes, lists, fenced code, inline marks. */
export function Markdown({ source }: { source: string }) {
  const lines = source.split("\n");
  const blocks: ReactNode[] = [];
  let key = 0;
  let index = 0;

  while (index < lines.length) {
    const line = lines[index]!;

    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const lang = fence[1] ?? "";
      const buffer: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index]!.startsWith("```")) {
        buffer.push(lines[index]!);
        index += 1;
      }
      index += 1; // closing fence
      blocks.push(<CodeBlock key={key++} lang={lang} code={buffer.join("\n")} />);
      continue;
    }

    const heading = line.match(HEADING_RE);
    if (heading) {
      const text = renderInline(heading[2] ?? "", `h${key}`);
      const size =
        (heading[1]?.length ?? 0) <= 2
          ? "text-2xl font-semibold tracking-tight"
          : "text-xl font-semibold";
      blocks.push(
        <p key={key++} className={`mt-2 mb-3 ${size}`}>
          {text}
        </p>,
      );
      index += 1;
      continue;
    }

    const quote = line.match(QUOTE_RE);
    if (quote) {
      blocks.push(
        <blockquote
          key={key++}
          className="rounded-r-lg border-l-2 border-brand bg-glass px-4 py-3 text-sm text-muted-foreground"
        >
          {renderInline(quote[1] ?? "", `q${key}`)}
        </blockquote>,
      );
      index += 1;
      continue;
    }

    const bullet = line.match(LIST_ITEM_RE);
    if (bullet) {
      const items: ReactNode[] = [];
      while (index < lines.length) {
        const item = lines[index]?.match(LIST_ITEM_RE);
        if (!item) break;
        items.push(
          <Fragment key={items.length}>
            {renderInline(item[1] ?? "", `ul${key}-${items.length}`)}
          </Fragment>,
        );
        index += 1;
      }
      blocks.push(
        <ul key={key++} className="list-disc space-y-1.5 pl-5">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>,
      );
      continue;
    }

    const ordered = line.match(ORDERED_ITEM_RE);
    if (ordered) {
      const items: ReactNode[] = [];
      while (index < lines.length) {
        const item = lines[index]?.match(ORDERED_ITEM_RE);
        if (!item) break;
        items.push(
          <Fragment key={items.length}>
            {renderInline(item[1] ?? "", `ol${key}-${items.length}`)}
          </Fragment>,
        );
        index += 1;
      }
      blocks.push(
        <ol key={key++} className="list-decimal space-y-1.5 pl-5">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>,
      );
      continue;
    }

    if (line.trim() === "") {
      index += 1;
      continue;
    }

    blocks.push(
      <p key={key++} className="leading-relaxed">
        {renderInline(line, `p${key}`)}
      </p>,
    );
    index += 1;
  }

  return (
    <div className="space-y-4 text-[15px] text-foreground/90 [&>p:first-child]:mt-0">{blocks}</div>
  );
}
