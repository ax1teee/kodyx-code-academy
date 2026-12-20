export type StatId = "students" | "lessons" | "languages" | "completion";

export interface Stat {
  id: StatId;
  value: number;
  suffix: string;
}

export const stats: Stat[] = [
  { id: "students", value: 120000, suffix: "+" },
  { id: "lessons", value: 850, suffix: "+" },
  { id: "languages", value: 8, suffix: "" },
  { id: "completion", value: 94, suffix: "%" },
];
