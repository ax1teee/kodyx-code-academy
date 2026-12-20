export interface CodeDemo {
  id: string;
  file: string;
  code: string;
  output: string[];
}

export const codeDemos: CodeDemo[] = [
  {
    id: "python",
    file: "main.py",
    code: [
      "# Твоя первая программа",
      "def greet(name):",
      '    return f"Привет, {name}!"',
      "",
      'for student in ["Аня", "Макс"]:',
      "    print(greet(student))",
    ].join("\n"),
    output: ["Привет, Аня!", "Привет, Макс!"],
  },
  {
    id: "javascript",
    file: "app.js",
    code: [
      "// Считаем прогресс ученика",
      "const lessons = [true, true, false, true];",
      "const done = lessons.filter(Boolean).length;",
      "",
      "console.log(`Пройдено: ${done} из 4`);",
    ].join("\n"),
    output: ["Пройдено: 3 из 4"],
  },
  {
    id: "go",
    file: "main.go",
    code: [
      "package main",
      "",
      'import "fmt"',
      "",
      "func main() {",
      "    for i := 1; i <= 3; i++ {",
      '        fmt.Println("Шаг", i)',
      "    }",
      "}",
    ].join("\n"),
    output: ["Шаг 1", "Шаг 2", "Шаг 3"],
  },
];

/** Tallest snippet, used to reserve the editor height so it never jumps. */
export const maxCodeLines = Math.max(...codeDemos.map((demo) => demo.code.split("\n").length));
export const maxOutputLines = Math.max(...codeDemos.map((demo) => demo.output.length));
