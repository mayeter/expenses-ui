"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  createExpenseList,
  fetchExpenseLists,
  updateExpenseList,
} from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { ExpenseListSummary, ListCurrency } from "@/lib/types";
import { CurrencySelect } from "./CurrencySelect";
import { LanguageSwitcher } from "./LanguageSwitcher";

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
  const [creating, setCreating] = useState(false);
  const latestLoad = useRef(0);
  const [newName, setNewName] = useState("");
  const [newCurrency, setNewCurrency] = useState<ListCurrency>("TRY");

  const load = useCallback(async () => {
    // Ignore answers for a scope the user has already switched away from.
    const loadId = ++latestLoad.current;
    const isLatest = () => loadId === latestLoad.current;
    setErr(null);
    setLoading(true);
    try {
      const data = await fetchExpenseLists(scope);
      if (isLatest()) setLists(data);
    } catch (e) {
      if (isLatest()) setErr(e instanceof Error ? e.message : t("errors.loadFailed"));
    } finally {
      if (isLatest()) setLoading(false);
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
    try {
      await createExpenseList({ name, currency: newCurrency, isFavorite: false });
    } catch (er) {
      setErr(er instanceof Error ? er.message : t("errors.saveFailed"));
      return;
    }
    setNewName("");
    setCreating(false);
    await load();
  }

  async function onToggleFavorite(lst: ExpenseListSummary) {
    await updateExpenseList(lst.id, { isFavorite: !lst.isFavorite });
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
            onClick={() => {
              if (s === scope) return;
              setLists([]);
              setScope(s);
            }}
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

      {loading ? (
        <div className="flex flex-col items-center gap-3 py-14">
          <div
            className="h-8 w-8 shrink-0 animate-spin rounded-full border-2 border-slate-600 border-t-accent"
            aria-hidden
          />
          <p className="text-center text-sm text-slate-500">{t("lists.loading")}</p>
        </div>
      ) : (
        <>
          {lists.length === 0 && scope === "shared" ? (
            <p className="rounded-2xl border border-slate-600 bg-surface-muted/60 px-4 py-8 text-center text-sm leading-relaxed text-slate-400">
              {t("lists.sharedHint")}
            </p>
          ) : null}
          <ul className="flex flex-col gap-2">
            {lists.map((lst) => (
              <li
                key={lst.id}
                className="flex items-center gap-1 rounded-2xl border border-slate-700 bg-surface-muted p-2"
              >
                {scope === "mine" ? (
                  <button
                    type="button"
                    onClick={() => void onToggleFavorite(lst)}
                    aria-label={lst.isFavorite ? t("lists.favoriteOff") : t("lists.favoriteOn")}
                    className="min-h-touch w-10 shrink-0 text-lg text-amber-400 hover:brightness-110"
                  >
                    {lst.isFavorite ? "★" : "☆"}
                  </button>
                ) : null}
                <Link
                  href={`/list/${lst.id}`}
                  className="min-w-0 flex-1 rounded-xl px-2 py-2 hover:bg-slate-800"
                >
                  <p className="truncate font-medium text-slate-100">{lst.name}</p>
                  <p className="text-xs text-slate-500">
                    {lst.currency || "TRY"}
                    {lst.role !== "owner" ? (
                      <span className="ml-2 text-accent">
                        · {lst.role === "viewer" ? t("lists.roleViewer") : t("lists.roleContributor")}
                      </span>
                    ) : null}
                  </p>
                </Link>
                {lst.canManageList ? (
                  <Link
                    href={`/list/${lst.id}/settings`}
                    aria-label={`${t("lists.edit")}: ${lst.name}`}
                    className="flex min-h-touch shrink-0 items-center rounded-xl border border-slate-600 px-3 text-sm text-slate-300 hover:bg-slate-800"
                  >
                    {t("lists.edit")}
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
          {scope === "mine" && !creating ? (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="mt-3 min-h-touch w-full rounded-2xl border border-dashed border-slate-600 text-sm font-medium text-accent hover:bg-accent/10"
            >
              {t("lists.new")}
            </button>
          ) : null}
          {scope === "mine" && creating ? (
            <form
              onSubmit={onCreate}
              className="mt-3 flex flex-col gap-2 rounded-2xl border border-slate-700 bg-surface-muted p-3"
            >
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t("lists.newPlaceholder")}
                aria-label={t("lists.newPlaceholder")}
                maxLength={128}
                className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-100 placeholder:text-slate-500"
              />
              <CurrencySelect value={newCurrency} onChange={setNewCurrency} />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="min-h-touch flex-1 rounded-xl border border-slate-600 text-sm font-medium text-slate-300 hover:bg-slate-800"
                >
                  {t("edit.cancel")}
                </button>
                <button
                  type="submit"
                  className="min-h-touch flex-1 rounded-xl bg-accent text-sm font-semibold text-surface hover:brightness-110"
                >
                  {t("lists.create")}
                </button>
              </div>
            </form>
          ) : null}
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
