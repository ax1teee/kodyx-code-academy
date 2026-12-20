export type TokenKind = "plain" | "comment" | "string" | "keyword" | "number" | "fn";

export interface Token {
  kind: TokenKind;
  text: string;
}

const TOKEN_RE =
  /(#.*$|\/\/.*$)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`[^`]*`?)|\b(def|return|for|in|if|else|const|let|function|import|from|package|func|true|false)\b|\b(\d+)\b|\b([A-Za-z_]\w*)(?=\()/gm;

/** Tiny tokenizer for the landing demo; tolerates half-typed code. */
export function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN_RE)) {
    const index = match.index;
    if (index > last) tokens.push({ kind: "plain", text: code.slice(last, index) });
    const kind: TokenKind = match[1]
      ? "comment"
      : match[2]
        ? "string"
        : match[3]
          ? "keyword"
          : match[4]
            ? "number"
            : "fn";
    tokens.push({ kind, text: match[0] });
    last = index + match[0].length;
  }
  if (last < code.length) tokens.push({ kind: "plain", text: code.slice(last) });
  return tokens;
}
