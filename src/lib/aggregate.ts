import type { Category, Expense } from "./types";

/** Recharts `dataKey` — kategori çubukları */
export function chartCategoryKey(categoryId: number): string {
  return `c_${categoryId}`;
}

export type DayCategoryRow = {
  key: string;
  label: string;
  /** Günün tüm kategorilerdeki toplamı (ayrı çubuk) */
  total: number;
} & Record<string, number>;

/**
 * Her gün için: tüm kategorilerde tutar (yoksa 0) + `total` alanı.
 * `categories` API sırası / sortOrder ile gelmeli (grafik ve lejant aynı renk sırası).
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

/** Pasta: aralıktaki harcamaların kategori toplamları (yalnızca tutarı pozitif olanlar). */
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
