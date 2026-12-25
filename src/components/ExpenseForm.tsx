"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Category } from "@/lib/types";
import { toYMD } from "@/lib/dates";

type Props = {
  currency?: string;
  categories: Category[];
  onCreated: () => void;
  createExpense: (body: {
    amount: number;
    categoryId: number;
    note?: string;
    occurredAt?: string;
  }) => Promise<void>;
};

export function ExpenseForm({ currency = "TRY", categories, onCreated, createExpense }: Props) {
  const { t, tCategory } = useI18n();
  const [amount, setAmount] = useState("");
  const [pickedCategoryId, setCategoryId] = useState(0);
  // Categories load after the first render, so fall back to the first one until the user picks.
  const categoryId = categories.some((c) => c.id === pickedCategoryId)
    ? pickedCategoryId
    : (categories[0]?.id ?? 0);
  const [note, setNote] = useState("");
  const [day, setDay] = useState(toYMD(new Date()));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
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
    const occurredAt = `${day}T12:00:00.000Z`;
    setBusy(true);
    try {
      await createExpense({
        amount: n,
        categoryId,
        note: note.trim() || undefined,
        occurredAt,
      });
      setAmount("");
      setNote("");
      onCreated();
    } catch (er) {
      setErr(er instanceof Error ? er.message : t("errors.saveFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 rounded-2xl bg-surface-muted p-4 shadow-lg"
    >
      <h2 className="text-lg font-semibold text-slate-100">{t("form.newTitle")}</h2>
      {err && (
        <p className="rounded-lg bg-red-950/80 px-3 py-2 text-sm text-red-200">
          {err}
        </p>
      )}
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        {t("form.amount")} ({currency})
        <input
          type="text"
          inputMode="decimal"
          autoComplete="transaction-amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0,00"
          className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-50 outline-none ring-accent focus:border-accent focus:ring-1"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        {t("form.date")}
        <input
          type="date"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-50 outline-none ring-accent focus:border-accent focus:ring-1"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        {t("form.category")}
        <select
          value={categoryId || ""}
          onChange={(e) => setCategoryId(Number(e.target.value))}
          className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-50 outline-none ring-accent focus:border-accent focus:ring-1"
        >
          {categories.length === 0 ? (
            <option value="">{t("form.noCategory")}</option>
          ) : (
            categories.map((c) => (
              <option key={c.id} value={c.id}>
                {tCategory(c.slug, c.name)}
              </option>
            ))
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        {t("form.noteOptional")}
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          className="rounded-xl border border-slate-600 bg-surface px-3 py-2 text-base text-slate-50 outline-none ring-accent focus:border-accent focus:ring-1"
        />
      </label>
      <button
        type="submit"
        disabled={busy || categories.length === 0}
        className="min-h-touch rounded-xl bg-accent font-medium text-surface transition hover:bg-sky-300 disabled:opacity-50"
      >
        {busy ? t("form.saving") : t("form.save")}
      </button>
    </form>
  );
}
