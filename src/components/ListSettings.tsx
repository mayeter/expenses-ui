"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deleteExpenseList, fetchExpenseList, updateExpenseList } from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { ExpenseListSummary, ListCurrency } from "@/lib/types";
import { CurrencySelect } from "./CurrencySelect";
import { ListCategoriesEditor } from "./ListCategoriesEditor";
import { ListSharesEditor } from "./ListSharesEditor";

type Props = {
  listId: number;
};

/** Everything that configures a list lives here, so the daily screens only deal with expenses. */
export function ListSettings({ listId }: Props) {
  const { t } = useI18n();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const [list, setList] = useState<ExpenseListSummary | null>(null);
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<ListCurrency>("TRY");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    fetchExpenseList(listId)
      .then((l) => {
        if (cancelled) return;
        setErr(null);
        setList(l);
        setName(l.name);
        setCurrency((l.currency || "TRY") as ListCurrency);
      })
      .catch((e) => {
        if (!cancelled) setErr(e instanceof Error ? e.message : String(e));
      });
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, listId]);

  const dirty =
    list !== null &&
    name.trim() !== "" &&
    (name.trim() !== list.name || currency !== list.currency);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!dirty) return;
    setErr(null);
    setBusy(true);
    try {
      const saved = await updateExpenseList(listId, { name: name.trim(), currency });
      setList(saved);
      setName(saved.name);
    } catch (er) {
      setErr(er instanceof Error ? er.message : t("errors.updateFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!confirm(t("lists.deleteConfirm"))) return;
    setErr(null);
    setBusy(true);
    try {
      await deleteExpenseList(listId);
      router.replace("/lists?manage=1");
    } catch (er) {
      setErr(er instanceof Error ? er.message : t("errors.deleteFailed"));
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col gap-4 px-4 pb-10 pt-4">
      <header>
        <div className="mb-3 flex justify-between gap-3 text-sm font-medium text-accent">
          <Link href={`/list/${listId}`} className="hover:underline">
            {t("settings.back")}
          </Link>
          <Link href="/lists?manage=1" className="hover:underline">
            {t("lists.title")}
          </Link>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          {t("settings.title")}
        </h1>
      </header>

      {err ? (
        <div className="rounded-xl border border-amber-800 bg-amber-950/50 px-4 py-3 text-sm text-amber-100">
          {err}
        </div>
      ) : null}

      {!list ? (
        err ? null : <p className="text-sm text-slate-500">{t("range.loading")}</p>
      ) : !list.canManageList ? (
        <p className="rounded-2xl border border-slate-600 bg-surface-muted/60 px-4 py-8 text-center text-sm text-slate-400">
          {t("settings.ownerOnly")}
        </p>
      ) : (
        <>
          <form
            onSubmit={onSave}
            className="flex flex-col gap-3 rounded-2xl border border-slate-700 bg-surface-muted/60 p-3"
          >
            <h2 className="text-sm font-semibold text-slate-200">{t("settings.general")}</h2>
            <label className="flex flex-col gap-1 text-xs text-slate-400">
              {t("settings.name")}
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={128}
                className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-100"
              />
            </label>
            <div className="flex flex-col gap-1 text-xs text-slate-400">
              {t("lists.currency")}
              <CurrencySelect value={currency} onChange={setCurrency} />
              {currency !== list.currency ? (
                <p className="text-amber-200">{t("settings.currencyHint")}</p>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={!dirty || busy}
              className="min-h-touch rounded-xl bg-accent text-sm font-semibold text-surface disabled:opacity-50"
            >
              {t("form.save")}
            </button>
          </form>

          {list.canManageShares ? <ListSharesEditor listId={listId} /> : null}
          {list.canManageCategories ? <ListCategoriesEditor listId={listId} /> : null}

          <button
            type="button"
            onClick={() => void onDelete()}
            disabled={busy}
            className="min-h-touch rounded-2xl border border-red-900 text-sm font-medium text-red-300 hover:bg-red-950/50 disabled:opacity-50"
          >
            {t("settings.delete")}
          </button>
        </>
      )}
    </div>
  );
}
