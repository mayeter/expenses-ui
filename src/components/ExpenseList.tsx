"use client";

import type { Expense } from "@/lib/types";
import { formatDateTime, formatTry } from "@/lib/format";

type Props = {
  expenses: Expense[];
  onDelete: (id: number) => Promise<void>;
};

export function ExpenseList({ expenses, onDelete }: Props) {
  if (expenses.length === 0) {
    return (
      <p className="rounded-2xl bg-surface-muted px-4 py-8 text-center text-slate-400">
        Bu aralıkta harcama yok.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {expenses.map((e) => (
        <li
          key={e.id}
          className="flex flex-col gap-2 rounded-2xl border border-slate-700 bg-surface-muted p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-medium text-slate-100">{formatTry(e.amount)}</p>
            <p className="text-sm text-slate-400">
              {e.category?.name ?? "Kategori"} · {formatDateTime(e.occurredAt)}
            </p>
            {e.note ? (
              <p className="mt-1 text-sm text-slate-300">{e.note}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onDelete(e.id)}
            className="min-h-touch shrink-0 rounded-xl border border-slate-600 px-4 text-sm text-slate-300 hover:bg-slate-800"
          >
            Sil
          </button>
        </li>
      ))}
    </ul>
  );
}
