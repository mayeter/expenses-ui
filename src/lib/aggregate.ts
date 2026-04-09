import type { Expense } from "./types";

export type DayTotal = { key: string; label: string; total: number };

export function aggregateByDay(expenses: Expense[]): DayTotal[] {
  const map = new Map<string, number>();
  for (const e of expenses) {
    const d = new Date(e.occurredAt);
    const key = toYMDLocal(d);
    map.set(key, (map.get(key) ?? 0) + e.amount);
  }
  const keys = [...map.keys()].sort();
  return keys.map((key) => {
    const [, m, day] = key.split("-");
    return { key, label: `${day}.${m}`, total: map.get(key) ?? 0 };
  });
}

function toYMDLocal(d: Date): string {
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${mo}-${day}`;
}
