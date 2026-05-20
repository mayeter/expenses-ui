"use client";

import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Expense } from "@/lib/types";
import { formatDateTime, formatMoney } from "@/lib/format";

type Props = {
  currency: string;
  expenses: Expense[];
  canModifyExpense?: (e: Expense) => boolean;
  showAddedBy?: boolean;
  allCount: number;
  onEdit: (e: Expense) => void;
  onDelete: (id: number) => Promise<void>;
  /** Boş liste kartında “harcama ekle” için Ekle sekmesine geçirir */
  onGoToAdd?: () => void;
};

export function ExpenseList({
  currency,
  expenses,
  canModifyExpense,
  showAddedBy = false,
  allCount,
  onEdit,
  onDelete,
  onGoToAdd,
}: Props) {
  const { t, tCategory, locale } = useI18n();

  if (allCount === 0) {
    return (
      <div className="rounded-2xl border border-slate-600/70 bg-gradient-to-b from-surface-muted to-surface-muted/70 px-5 py-10 text-center shadow-sm shadow-black/20">
        <p className="text-lg font-semibold tracking-tight text-slate-100">
          {t("list.welcomeTitle")}
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
          {t("list.welcomeBody")}
        </p>
        {onGoToAdd ? (
          <button
            type="button"
            onClick={onGoToAdd}
            className="mt-6 min-h-touch rounded-xl bg-accent px-5 text-sm font-semibold text-surface shadow-sm transition hover:brightness-110 active:brightness-95"
          >
            {t("list.welcomeCta")}
          </button>
        ) : null}
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <p className="rounded-2xl bg-surface-muted px-4 py-8 text-center text-slate-400">
        {t("list.emptyFilter")}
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
            <p className="font-medium text-slate-100">
              {formatMoney(e.amount, currency, locale)}
            </p>
            <p className="text-sm text-slate-400">
              {e.category
                ? e.category.deleted
                  ? `${tCategory(e.category.slug, e.category.name)} (${t("category.deleted")})`
                  : tCategory(e.category.slug, e.category.name)
                : t("list.categoryFallback")}{" "}
              ·{" "}
              {formatDateTime(e.occurredAt, locale)}
              {showAddedBy ? (
                <span className="text-slate-500">
                  {" "}
                  · {e.addedByMe ? t("sharing.addedByYou") : t("sharing.addedByOther")}
                </span>
              ) : null}
            </p>
            {e.note ? (
              <p className="mt-1 text-sm text-slate-300">{e.note}</p>
            ) : null}
          </div>
          {canModifyExpense?.(e) !== false ? (
          <div className="flex shrink-0 gap-2 sm:flex-col sm:items-stretch">
            <button
              type="button"
              onClick={() => onEdit(e)}
              className="min-h-touch rounded-xl border border-slate-600 px-4 text-sm text-accent hover:bg-slate-800"
            >
              {t("list.edit")}
            </button>
            <button
              type="button"
              onClick={() => onDelete(e.id)}
              className="min-h-touch rounded-xl border border-slate-600 px-4 text-sm text-slate-300 hover:bg-slate-800"
            >
              {t("list.delete")}
            </button>
          </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
