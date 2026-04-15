import type { Category, Expense } from "./types";

/** Recharts bar `dataKey` for a category series. */
export function chartCategoryKey(categoryId: number): string {
  return `c_${categoryId}`;
}

export type DayCategoryRow = {
  key: string;
  label: string;
  /** Sum across categories for that day (separate bar when enabled). */
  total: number;
} & Record<string, number>;

/**
 * Per day: amount per category (0 if none) plus `total`.
 * `categories` should follow API sortOrder so chart and legend share the same color order.
 */
export function aggregateByDayAndCategory(
  expenses: Expense[],
  categories: Category[],
): DayCategoryRow[] {
  const sorted = [...categories].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id - b.id,
  );
  const dayMap = new Map<string, Map<number, number>>();

  for (const e of expenses) {
    const d = new Date(e.occurredAt);
    const dayKey = toYMDLocal(d);
    if (!dayMap.has(dayKey)) dayMap.set(dayKey, new Map());
    const m = dayMap.get(dayKey)!;
    m.set(e.categoryId, (m.get(e.categoryId) ?? 0) + e.amount);
  }

  const keys = [...dayMap.keys()].sort();
  return keys.map((key) => {
    const perCat = dayMap.get(key)!;
    let sum = 0;
    const row: DayCategoryRow = {
      key,
      label: formatDayLabel(key),
      total: 0,
    } as DayCategoryRow;
    for (const c of sorted) {
      const v = perCat.get(c.id) ?? 0;
      row[chartCategoryKey(c.id)] = v;
      sum += v;
    }
    row.total = sum;
    return row;
  });
}

function toYMDLocal(d: Date): string {
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${mo}-${day}`;
}

function formatDayLabel(key: string): string {
  const [, m, day] = key.split("-");
  return `${day}.${m}`;
}

/** Pie chart: category totals in range (only slices with positive amount). */
export type PieSlice = {
  categoryId: number;
  name: string;
  value: number;
};

export function aggregateForPieChart(
  expenses: Expense[],
  categories: Category[],
): PieSlice[] {
  const sorted = [...categories].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id - b.id,
  );
  const sums = new Map<number, number>();
  for (const e of expenses) {
    sums.set(e.categoryId, (sums.get(e.categoryId) ?? 0) + e.amount);
  }
  return sorted
    .map((c) => ({
      categoryId: c.id,
      name: c.name,
      value: sums.get(c.id) ?? 0,
    }))
    .filter((s) => s.value > 0);
}
