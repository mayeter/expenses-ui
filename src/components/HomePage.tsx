"use client";

import { UserButton, useAuth, useUser } from "@clerk/nextjs";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createExpense as apiCreate,
  deleteExpense as apiDelete,
  fetchExpenseList,
  fetchListCategories,
  fetchExpenses,
  updateExpense as apiUpdate,
} from "@/lib/api";
import {
  aggregateByDayAndCategory,
  aggregateForPieChart,
} from "@/lib/aggregate";
import { rollingRange, toYMD } from "@/lib/dates";
import type { MessageKey } from "@/lib/i18n/messages";
import type { Category, Expense } from "@/lib/types";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { ChartLoading } from "./ChartLoading";
import { ListCategoriesEditor } from "./ListCategoriesEditor";
import { ExpenseEditDialog } from "./ExpenseEditDialog";
import { ExpenseForm } from "./ExpenseForm";
import { ExpenseList } from "./ExpenseList";
import { LanguageSwitcher } from "./LanguageSwitcher";

const ChartLazy = dynamic(
  () => import("./DailyChart").then((m) => ({ default: m.DailyChart })),
  {
    ssr: false,
    loading: () => <ChartLoading />,
  },
);

type Tab = "add" | "chart" | "list";

type HomePageProps = {
  listId: number;
};

export function HomePage({ listId }: HomePageProps) {
  const { t, tCategory } = useI18n();
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { user, isLoaded: userLoaded } = useUser();
  const profileLabel = useMemo((): { text: string; title: string } | null => {
    if (!userLoaded || !user) return null;
    const first = user.firstName?.trim();
    const last = user.lastName?.trim();
    const fromNames = [first, last].filter((p): p is string => Boolean(p)).join(" ");
    if (fromNames) return { text: fromNames, title: fromNames };
    const full = user.fullName?.trim();
    if (full) return { text: full, title: full };
    const uname = user.username?.trim();
    if (uname) return { text: uname, title: uname };
    const email =
      user.primaryEmailAddress?.emailAddress?.trim() ??
      user.emailAddresses?.[0]?.emailAddress?.trim();
    if (email) {
      const at = email.indexOf("@");
      const text = at > 0 ? email.slice(0, at) : email;
      return { text, title: email };
    }
    return null;
  }, [userLoaded, user]);
  const [tab, setTab] = useState<Tab>("add");
  const [listCurrency, setListCurrency] = useState("TRY");
  const [listMeta, setListMeta] = useState<Awaited<ReturnType<typeof fetchExpenseList>> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [from, setFrom] = useState(() => rollingRange(30).from);
  const [to, setTo] = useState(() => rollingRange(30).to);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [listCategoryId, setListCategoryId] = useState<number | "">("");
  const [listQuery, setListQuery] = useState("");

  const loadAll = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [list, cats, ex] = await Promise.all([
        fetchExpenseList(listId),
        fetchListCategories(listId),
        fetchExpenses(listId, from, to),
      ]);
      setListCurrency(list.currency || "TRY");
      setListMeta(list);
      setCategories(cats);
      setExpenses(ex);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errors.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [from, to, listId, t]);

  useEffect(() => {
    if (!authLoaded || !isSignedIn) return;
    void loadAll();
  }, [authLoaded, isSignedIn, loadAll]);

  const chartData = useMemo(
    () => aggregateByDayAndCategory(expenses, categories),
    [expenses, categories],
  );

  const pieData = useMemo(
    () => aggregateForPieChart(expenses, categories),
    [expenses, categories],
  );

  const [chartVariant, setChartVariant] = useState<"bar" | "pie">("bar");
  const [barTotalsOnly, setBarTotalsOnly] = useState(false);

  const listFiltered = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    return expenses.filter((e) => {
      if (listCategoryId !== "" && e.categoryId !== listCategoryId) {
        return false;
      }
      if (q) {
        const inNote = (e.note ?? "").toLowerCase().includes(q);
        const catLabel = tCategory(
          e.category?.slug,
          e.category?.name ?? "",
        ).toLowerCase();
        const inCat = catLabel.includes(q);
        if (!inNote && !inCat) return false;
      }
      return true;
    });
  }, [expenses, listCategoryId, listQuery, tCategory]);

  async function handleCreate(body: Parameters<typeof apiCreate>[1]) {
    await apiCreate(listId, body);
    await loadAll();
  }

  async function handleDelete(id: number) {
    await apiDelete(listId, id);
    await loadAll();
  }

  async function handleUpdate(
    id: number,
    body: {
      amount: number;
      categoryId: number;
      note: string;
      occurredAt: string;
    },
  ) {
    await apiUpdate(listId, id, body);
    await loadAll();
  }

  function setPreset(days: number) {
    const r = rollingRange(days);
    setFrom(r.from);
    setTo(r.to);
  }

  if (!authLoaded) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 px-4 py-24">
        <div
          className="h-9 w-9 shrink-0 animate-spin rounded-full border-2 border-slate-600 border-t-accent"
          aria-hidden
        />
        <p className="text-center text-sm text-slate-500">{t("lists.sessionLoading")}</p>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4">
        <Link
          href="/sign-in"
          className="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-surface hover:brightness-110"
        >
          {t("lists.signInCta")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col px-4 pb-28 pt-4">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/lists?manage=1"
            className="mb-2 inline-block text-sm font-medium text-accent hover:underline"
          >
            {t("lists.backToLists")}
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            {t("app.title")}
          </h1>
          <p className="text-sm text-slate-400">
            {listCurrency} · {t("app.subtitle")}
            {listMeta && listMeta.role !== "owner" ? (
              <span className="ml-2 rounded-full bg-surface-muted px-2 py-0.5 text-xs text-accent">
                {listMeta.role === "viewer"
                  ? t("lists.roleViewer")
                  : t("lists.roleContributor")}
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-row items-center justify-end gap-3 sm:flex-col sm:items-end">
          <div className="flex max-w-[min(100%,18rem)] flex-row items-center justify-end gap-2 sm:max-w-none">
            {profileLabel ? (
              <span
                className="truncate text-right text-sm font-medium text-slate-200"
                title={profileLabel.title}
              >
                {profileLabel.text}
              </span>
            ) : null}
            <UserButton />
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      {listMeta && !listMeta.canAddExpenses ? (
        <div className="mb-4 rounded-xl border border-slate-600 bg-surface-muted/60 px-4 py-3 text-sm text-slate-300">
          {t("sharing.readOnlyBanner")}
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 rounded-xl border border-amber-800 bg-amber-950/50 px-4 py-3 text-sm text-amber-100">
          {error}
        </div>
      ) : null}

      <section className="mb-4 rounded-2xl bg-surface-muted/80 p-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          {t("range.title")}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreset(7)}
            className="rounded-full bg-surface px-3 py-1.5 text-sm text-slate-200 ring-1 ring-slate-600"
          >
            {t("range.days7")}
          </button>
          <button
            type="button"
            onClick={() => setPreset(30)}
            className="rounded-full bg-surface px-3 py-1.5 text-sm text-slate-200 ring-1 ring-slate-600"
          >
            {t("range.days30")}
          </button>
          <button
            type="button"
            onClick={() => {
              const day = toYMD(new Date());
              setFrom(day);
              setTo(day);
            }}
            className="rounded-full bg-surface px-3 py-1.5 text-sm text-slate-200 ring-1 ring-slate-600"
          >
            {t("range.today")}
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label className="flex flex-1 flex-col gap-1 text-xs text-slate-400">
            {t("range.from")}
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="min-h-touch rounded-xl border border-slate-600 bg-surface px-2 text-sm text-slate-100"
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-xs text-slate-400">
            {t("range.to")}
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="min-h-touch rounded-xl border border-slate-600 bg-surface px-2 text-sm text-slate-100"
            />
          </label>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          className="mt-3 w-full min-h-touch rounded-xl border border-accent/50 text-sm font-medium text-accent hover:bg-accent/10 disabled:opacity-50"
        >
          {loading ? t("range.loading") : t("range.refresh")}
        </button>
      </section>

      {listMeta?.canManageCategories ? <ListCategoriesEditor listId={listId} /> : null}

      <div className="flex-1">
        {tab === "add" && listMeta?.canAddExpenses !== false ? (
          <ExpenseForm
            currency={listCurrency}
            categories={categories}
            onCreated={() => setTab("list")}
            createExpense={handleCreate}
          />
        ) : null}
        {tab === "chart" ? (
          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-100">
              {t("charts.title")}
            </h2>
            <div className="mb-3 flex rounded-xl bg-surface-muted/80 p-1 ring-1 ring-slate-700">
              <button
                type="button"
                onClick={() => setChartVariant("bar")}
                className={`min-h-touch flex-1 rounded-lg px-3 text-sm font-medium transition ${
                  chartVariant === "bar"
                    ? "bg-accent text-surface"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t("charts.bar")}
              </button>
              <button
                type="button"
                onClick={() => setChartVariant("pie")}
                className={`min-h-touch flex-1 rounded-lg px-3 text-sm font-medium transition ${
                  chartVariant === "pie"
                    ? "bg-accent text-surface"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t("charts.pie")}
              </button>
            </div>
            {chartVariant === "bar" ? (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-surface-muted/60 px-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-200">
                    {t("charts.dailyTotalBar")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t("charts.dailyTotalBarHint")}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={barTotalsOnly}
                  onClick={() => setBarTotalsOnly((v) => !v)}
                  className={`relative h-9 w-14 shrink-0 rounded-full transition-colors ${
                    barTotalsOnly ? "bg-accent" : "bg-slate-600"
                  }`}
                >
                  <span
                    className={`pointer-events-none absolute top-1 left-1 h-7 w-7 rounded-full bg-white shadow transition-transform ${
                      barTotalsOnly ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            ) : null}
            <ChartLazy
              currency={listCurrency}
              variant={chartVariant}
              barTotalsOnly={barTotalsOnly}
              barData={chartData}
              pieData={pieData}
              categories={categories}
            />
          </div>
        ) : null}
        {tab === "list" ? (
          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-100">
              {t("list.title")}
            </h2>
            <div className="mb-4 flex flex-col gap-3 rounded-2xl bg-surface-muted/80 p-3">
              <label className="flex flex-col gap-1 text-xs text-slate-400">
                {t("list.category")}
                <select
                  value={listCategoryId === "" ? "" : String(listCategoryId)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setListCategoryId(v === "" ? "" : Number(v));
                  }}
                  className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100"
                >
                  <option value="">{t("list.all")}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs text-slate-400">
                {t("list.search")}
                <input
                  type="search"
                  value={listQuery}
                  onChange={(e) => setListQuery(e.target.value)}
                  placeholder={t("list.searchPlaceholder")}
                  autoComplete="off"
                  className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100 placeholder:text-slate-500"
                />
              </label>
            </div>
            <ExpenseList
              currency={listCurrency}
              expenses={listFiltered}
              canModifyExpense={(e) =>
                listMeta?.role === "owner" || Boolean(e.addedByMe)
              }
              showAddedBy={listMeta?.role !== "owner"}
              allCount={expenses.length}
              onEdit={setEditing}
              onDelete={handleDelete}
              onGoToAdd={() => setTab("add")}
            />
          </div>
        ) : null}
      </div>

      <ExpenseEditDialog
        expense={editing}
        categories={categories}
        onClose={() => setEditing(null)}
        onSave={handleUpdate}
      />

      <nav className="fixed bottom-0 left-0 right-0 border-t border-slate-700 bg-surface-muted/95 pb-safe backdrop-blur supports-[backdrop-filter]:bg-surface-muted/80">
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-1 px-2 py-2">
          {(
            [
              ["add", "nav.add"],
              ["chart", "nav.chart"],
              ["list", "nav.list"],
            ] as const
          )
            .filter(([id]) => listMeta?.canAddExpenses !== false || id !== "add")
            .map(([id, key]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-touch rounded-xl text-sm font-medium transition ${
                tab === id
                  ? "bg-accent text-surface"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {t(key as MessageKey)}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
