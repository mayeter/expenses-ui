"use client";

import type { Expense } from "@/lib/types";
import { formatDateTime, formatTry } from "@/lib/format";

type Props = {
  expenses: Expense[];
  allCount: number;
  onEdit: (e: Expense) => void;
  onDelete: (id: number) => Promise<void>;
};

export function ExpenseList({
  expenses,
  allCount,
  onEdit,
  onDelete,
}: Props) {
  if (allCount === 0) {
    return (
      <p className="rounded-2xl bg-surface-muted px-4 py-8 text-center text-slate-400">
        Bu aralıkta harcama yok.
      </p>
    );
  }

  if (expenses.length === 0) {
    return (
      <p className="rounded-2xl bg-surface-muted px-4 py-8 text-center text-slate-400">
        Filtreye uyan harcama yok.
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
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-100">{formatTry(e.amount)}</p>
            <p className="text-sm text-slate-400">
              {e.category?.name ?? "Kategori"} · {formatDateTime(e.occurredAt)}
            </p>
            {e.note ? (
              <p className="mt-1 text-sm text-slate-300">{e.note}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 gap-2 sm:flex-col sm:items-stretch">
            <button
              type="button"
              onClick={() => onEdit(e)}
              className="min-h-touch rounded-xl border border-slate-600 px-4 text-sm text-accent hover:bg-slate-800"
            >
              Düzenle
            </button>
            <button
              type="button"
              onClick={() => onDelete(e.id)}
              className="min-h-touch rounded-xl border border-slate-600 px-4 text-sm text-slate-300 hover:bg-slate-800"
            >
              Sil
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
