"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { toYMD } from "@/lib/dates";
import type { Category, Expense } from "@/lib/types";

type Props = {
  expense: Expense | null;
  categories: Category[];
  onClose: () => void;
  onSave: (
    id: number,
    body: {
      amount: number;
      categoryId: number;
      note: string;
      occurredAt: string;
    },
  ) => Promise<void>;
};

export function ExpenseEditDialog({
  expense,
  categories,
  onClose,
  onSave,
}: Props) {
  const { t, tCategory } = useI18n();
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState(0);
  const [note, setNote] = useState("");
  const [day, setDay] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!expense) return;
    setAmount(String(expense.amount).replace(".", ","));
    setCategoryId(expense.categoryId);
    setNote(expense.note ?? "");
    setDay(toYMD(new Date(expense.occurredAt)));
    setErr(null);
  }, [expense]);

  useEffect(() => {
    if (!expense) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expense, onClose]);

  if (!expense) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!expense) return;
    setErr(null);
    const n = Number(String(amount).replace(",", "."));
    if (!Number.isFinite(n) || n <= 0) {
      setErr(t("errors.invalidAmount"));
      return;
    }
    if (!categoryId) {
      setErr(t("errors.pickCategory"));
      return;
    }
    setBusy(true);
    try {
      await onSave(expense.id, {
        amount: n,
        categoryId,
        note: note.trim(),
        occurredAt: `${day}T12:00:00.000Z`,
      });
      onClose();
    } catch (er) {
      setErr(er instanceof Error ? er.message : t("errors.updateFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-expense-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-2xl border border-slate-700 bg-surface-muted p-4 shadow-xl sm:rounded-2xl"
      >
        <h2
          id="edit-expense-title"
          className="mb-4 text-lg font-semibold text-slate-100"
        >
          {t("edit.title")}
        </h2>
        {err ? (
          <p className="mb-3 rounded-lg bg-red-950/80 px-3 py-2 text-sm text-red-200">
            {err}
          </p>
        ) : null}
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            {t("form.amount")}
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-50 outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            {t("form.date")}
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-50 outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            {t("form.category")}
            <select
              value={categoryId || ""}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-50 outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {tCategory(c.slug, c.name)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            {t("edit.note")}
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="rounded-xl border border-slate-600 bg-surface px-3 py-2 text-base text-slate-50 outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </label>
        </div>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-touch flex-1 rounded-xl border border-slate-600 text-sm font-medium text-slate-300 hover:bg-slate-800"
          >
            {t("edit.cancel")}
          </button>
          <button
            type="submit"
            disabled={busy}
            className="min-h-touch flex-1 rounded-xl bg-accent font-medium text-surface hover:bg-sky-300 disabled:opacity-50"
          >
            {busy ? t("form.saving") : t("form.save")}
          </button>
        </div>
      </form>
    </div>
  );
}
