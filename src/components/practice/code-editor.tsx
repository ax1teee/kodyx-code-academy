import { useState } from "react";
import { Editor, type Monaco } from "@monaco-editor/react";

import { cn } from "@/lib/utils";

/**
 * Monaco editor, mounted only when the learner focuses the code area —
 * the multi-megabyte editor never loads on pages that don't need it.
 */

type EditorTheme = "kodyx-dark" | "kodyx-light" | "vs-dark" | "light";

const THEME_OPTIONS: { id: EditorTheme; label: string }[] = [
  { id: "kodyx-dark", label: "Kodyx тёмная" },
  { id: "kodyx-light", label: "Kodyx светлая" },
  { id: "vs-dark", label: "Тёмная классическая" },
  { id: "light", label: "Светлая классическая" },
];

function monacoLanguage(language: string): string {
  switch (language) {
    case "htmlcss":
      return "javascript";
    default:
      return language;
  }
}

function defineThemes(monaco: Monaco) {
  monaco.editor.defineTheme("kodyx-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "7A7A96", fontStyle: "italic" },
      { token: "string", foreground: "9CE0A8" },
      { token: "keyword", foreground: "C4A5FF" },
      { token: "number", foreground: "FFC98A" },
    ],
    colors: {
      "editor.background": "#1B1B27",
      "editor.lineHighlightBackground": "#26263A",
      "editorLineNumber.foreground": "#5A5A78",
    },
  });
  monaco.editor.defineTheme("kodyx-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "comment", foreground: "8A8AA0", fontStyle: "italic" },
      { token: "string", foreground: "1E7B3C" },
      { token: "keyword", foreground: "7A3FE0" },
      { token: "number", foreground: "B45A00" },
    ],
    colors: {
      "editor.background": "#FAFAFC",
      "editor.lineHighlightBackground": "#EFEFF7",
      "editorLineNumber.foreground": "#A0A0B8",
    },
  });
}

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  height?: number;
}

export function CodeEditor({ value, onChange, language, height = 320 }: CodeEditorProps) {
  const [theme, setTheme] = useState<EditorTheme>("kodyx-dark");
  const [mounted, setMounted] = useState(false);

  if (!mounted) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-end">
          <ThemeSelect theme={theme} setTheme={setTheme} />
        </div>
        <button
          type="button"
          onClick={() => setMounted(true)}
          className="w-full rounded-2xl border bg-glass p-6 font-mono text-sm text-muted-foreground transition-colors hover:border-brand/40"
          style={{ minHeight: height / 2 }}
        >
          Нажмите, чтобы загрузить редактор кода
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end">
        <ThemeSelect theme={theme} setTheme={setTheme} />
      </div>
      <div className="overflow-hidden rounded-2xl border">
        <Editor
          height={height}
          language={monacoLanguage(language)}
          theme={theme}
          value={value}
          beforeMount={defineThemes}
          onChange={(next) => onChange(next ?? "")}
          loading={<p className="p-6 text-sm text-muted-foreground">Загружаем редактор…</p>}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            scrollBeyondLastLine: false,
            tabSize: 4,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}

function ThemeSelect({
  theme,
  setTheme,
}: {
  theme: EditorTheme;
  setTheme: (t: EditorTheme) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-xs text-muted-foreground">
      Тема
      <select
        value={theme}
        onChange={(event) => setTheme(event.target.value as EditorTheme)}
        className={cn("rounded-lg border bg-transparent px-2 py-1 text-xs")}
      >
        {THEME_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
