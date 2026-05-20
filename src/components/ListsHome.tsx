"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  createExpenseList,
  deleteExpenseList,
  fetchExpenseLists,
  updateExpenseList,
} from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { ExpenseListSummary, ListCurrency } from "@/lib/types";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ListSharesEditor } from "./ListSharesEditor";

function ListsShell({ message }: { message: string }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col px-4 pb-10 pt-4">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-24">
        <div
          className="h-9 w-9 shrink-0 animate-spin rounded-full border-2 border-slate-600 border-t-accent"
          aria-hidden
        />
        <p className="text-center text-sm text-slate-500">{message}</p>
      </div>
    </div>
  );
}

function ListsSuspenseFallback() {
  const { t } = useI18n();
  return <ListsShell message={t("lists.loading")} />;
}

function ListsHomeContent() {
  const { t } = useI18n();
  const { isLoaded, isSignedIn } = useAuth();
  const searchParams = useSearchParams();
  const manage = searchParams.get("manage") === "1";

  const [scope, setScope] = useState<"mine" | "shared">("mine");
  const [lists, setLists] = useState<ExpenseListSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newCurrency, setNewCurrency] = useState<ListCurrency>("TRY");

  const load = useCallback(async () => {
    setErr(null);
    setLoading(true);
    try {
      const data = await fetchExpenseLists(scope);
      setLists(data);
    } catch (e) {
      setErr(e instanceof Error ? e.message : t("errors.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [scope, t]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    void load();
  }, [isLoaded, isSignedIn, load]);

  const shouldAutoOpen =
    isLoaded &&
    isSignedIn &&
    !loading &&
    !err &&
    scope === "mine" &&
    !manage &&
    lists.length > 0;

  useEffect(() => {
    if (!shouldAutoOpen) return;
    const id = lists.find((l) => l.isFavorite)?.id ?? lists[0].id;
    // Full navigation: client `router.replace` after sign-in can leave a blank shell until refresh.
    window.location.replace(`/list/${id}`);
  }, [shouldAutoOpen, lists]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    await createExpenseList({ name, currency: newCurrency, isFavorite: false });
    setNewName("");
    await load();
  }

  async function onToggleFavorite(lst: ExpenseListSummary) {
    await updateExpenseList(lst.id, { isFavorite: !lst.isFavorite });
    await load();
  }

  async function onDelete(lst: ExpenseListSummary) {
    if (!confirm(t("lists.deleteConfirm"))) return;
    await deleteExpenseList(lst.id);
    await load();
  }

  if (!isLoaded) {
    return <ListsShell message={t("lists.sessionLoading")} />;
  }

  if (!isSignedIn) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 pb-10 pt-4">
        <Link
          href="/sign-in"
          className="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-surface hover:brightness-110"
        >
          {t("lists.signInCta")}
        </Link>
      </div>
    );
  }

  if (shouldAutoOpen) {
    return <ListsShell message={t("lists.openingList")} />;
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col px-4 pb-10 pt-4">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            {t("lists.title")}
          </h1>
          <p className="text-sm text-slate-400">{t("lists.subtitle")}</p>
        </div>
        <div className="flex flex-row items-center justify-end gap-3 sm:flex-col sm:items-end">
          <UserButton />
          <LanguageSwitcher />
        </div>
      </header>

      {err ? (
        <div className="mb-4 rounded-xl border border-amber-800 bg-amber-950/50 px-4 py-3 text-sm text-amber-100">
          {err}
        </div>
      ) : null}

      <div className="mb-4 flex rounded-xl bg-surface-muted/80 p-1 ring-1 ring-slate-700">
        {(["mine", "shared"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setScope(s)}
            className={`min-h-touch flex-1 rounded-lg px-3 text-sm font-medium transition ${
              scope === s
                ? "bg-accent text-surface"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t(s === "mine" ? "lists.filterMine" : "lists.filterShared")}
          </button>
        ))}
      </div>

      {scope === "shared" ? (
        <p className="rounded-2xl border border-slate-600 bg-surface-muted/60 px-4 py-8 text-center text-sm leading-relaxed text-slate-400">
          {t("lists.sharedHint")}
        </p>
      ) : loading ? (
        <div className="flex flex-col items-center gap-3 py-14">
          <div
            className="h-8 w-8 shrink-0 animate-spin rounded-full border-2 border-slate-600 border-t-accent"
            aria-hidden
          />
          <p className="text-center text-sm text-slate-500">{t("lists.loading")}</p>
        </div>
      ) : (
        <>
          {scope === "mine" ? (
          <form onSubmit={onCreate} className="mb-4 flex flex-col gap-2">
            <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t("lists.newPlaceholder")}
              className="min-h-touch flex-1 rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100 placeholder:text-slate-500"
            />
            <select
              value={newCurrency}
              onChange={(e) => setNewCurrency(e.target.value as ListCurrency)}
              className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100 sm:w-36"
              aria-label={t("lists.currency")}
            >
              <option value="TRY">{t("lists.currencyTRY")}</option>
              <option value="USD">{t("lists.currencyUSD")}</option>
              <option value="EUR">{t("lists.currencyEUR")}</option>
              <option value="GBP">{t("lists.currencyGBP")}</option>
            </select>
            <button
              type="submit"
              className="min-h-touch rounded-xl bg-accent px-4 text-sm font-semibold text-surface hover:brightness-110 sm:w-auto"
            >
              {t("lists.create")}
            </button>
            </div>
          </form>
          ) : null}
          <ul className="flex flex-col gap-2">
            {lists.map((lst) => (
              <li
                key={lst.id}
                className="flex flex-col gap-2 rounded-2xl border border-slate-700 bg-surface-muted p-3"
              >
                <div className="flex items-center gap-2">
                {scope === "mine" ? (
                <button
                  type="button"
                  onClick={() => void onToggleFavorite(lst)}
                  aria-label={lst.isFavorite ? t("lists.favoriteOff") : t("lists.favoriteOn")}
                  className="shrink-0 text-lg text-amber-400 hover:brightness-110"
                >
                  {lst.isFavorite ? "★" : "☆"}
                </button>
                ) : (
                  <span className="shrink-0 w-6" aria-hidden />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-100">{lst.name}</p>
                  <p className="text-xs text-slate-500">
                    {lst.currency || "TRY"}
                    {lst.role && lst.role !== "owner" ? (
                      <span className="ml-2 text-accent">
                        · {lst.role === "viewer" ? t("lists.roleViewer") : t("lists.roleContributor")}
                      </span>
                    ) : null}
                  </p>
                </div>
                <Link
                  href={`/list/${lst.id}`}
                  className="shrink-0 rounded-xl border border-accent/50 px-3 py-2 text-sm font-medium text-accent hover:bg-accent/10"
                >
                  {t("lists.open")}
                </Link>
                {scope === "mine" && lst.canManageList !== false ? (
                <button
                  type="button"
                  onClick={() => void onDelete(lst)}
                  className="shrink-0 rounded-xl border border-slate-600 px-3 py-2 text-sm text-slate-400 hover:bg-slate-800"
                >
                  {t("lists.delete")}
                </button>
                ) : null}
                </div>
                {manage && lst.canManageShares ? (
                  <ListSharesEditor listId={lst.id} />
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function ListsHome() {
  return (
    <Suspense fallback={<ListsSuspenseFallback />}>
      <ListsHomeContent />
    </Suspense>
  );
}
