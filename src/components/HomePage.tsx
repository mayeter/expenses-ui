"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createExpense as apiCreate,
  deleteExpense as apiDelete,
  fetchCategories,
  fetchExpenses,
  updateExpense as apiUpdate,
} from "@/lib/api";
import {
  aggregateByDayAndCategory,
  aggregateForPieChart,
} from "@/lib/aggregate";
import { rollingRange, toYMD } from "@/lib/dates";
import type { Category, Expense } from "@/lib/types";
import { ExpenseEditDialog } from "./ExpenseEditDialog";
import { ExpenseForm } from "./ExpenseForm";
import { ExpenseList } from "./ExpenseList";

const ChartLazy = dynamic(
  () => import("./DailyChart").then((m) => ({ default: m.DailyChart })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 items-center justify-center rounded-2xl bg-surface-muted text-slate-400">
        Grafik yükleniyor…
      </div>
    ),
  },
);

type Tab = "add" | "chart" | "list";

export function HomePage() {
  const [tab, setTab] = useState<Tab>("add");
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
      const [cats, ex] = await Promise.all([
        fetchCategories(),
        fetchExpenses(from, to),
      ]);
      setCategories(cats);
      setExpenses(ex);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yükleme hatası");
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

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
        const inCat = (e.category?.name ?? "").toLowerCase().includes(q);
        if (!inNote && !inCat) return false;
      }
      return true;
    });
  }, [expenses, listCategoryId, listQuery]);

  async function handleCreate(body: Parameters<typeof apiCreate>[0]) {
    await apiCreate(body);
    await loadAll();
  }

  async function handleDelete(id: number) {
    await apiDelete(id);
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
    await apiUpdate(id, body);
    await loadAll();
  }

  function setPreset(days: number) {
    const r = rollingRange(days);
    setFrom(r.from);
    setTo(r.to);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col px-4 pb-28 pt-4">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          Harcamalar
        </h1>
        <p className="text-sm text-slate-400">TL · tek liste (MVP)</p>
      </header>

      {error ? (
        <div className="mb-4 rounded-xl border border-amber-800 bg-amber-950/50 px-4 py-3 text-sm text-amber-100">
          {error}
        </div>
      ) : null}

      <section className="mb-4 rounded-2xl bg-surface-muted/80 p-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          Aralık
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreset(7)}
            className="rounded-full bg-surface px-3 py-1.5 text-sm text-slate-200 ring-1 ring-slate-600"
          >
            7 gün
          </button>
          <button
            type="button"
            onClick={() => setPreset(30)}
            className="rounded-full bg-surface px-3 py-1.5 text-sm text-slate-200 ring-1 ring-slate-600"
          >
            30 gün
          </button>
          <button
            type="button"
            onClick={() => {
              const t = toYMD(new Date());
              setFrom(t);
              setTo(t);
            }}
            className="rounded-full bg-surface px-3 py-1.5 text-sm text-slate-200 ring-1 ring-slate-600"
          >
            Bugün
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label className="flex flex-1 flex-col gap-1 text-xs text-slate-400">
            Başlangıç
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="min-h-touch rounded-xl border border-slate-600 bg-surface px-2 text-sm text-slate-100"
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-xs text-slate-400">
            Bitiş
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
          {loading ? "Yükleniyor…" : "Verileri yenile"}
        </button>
      </section>

      <div className="flex-1">
        {tab === "add" ? (
          <ExpenseForm
            categories={categories}
            onCreated={() => setTab("list")}
            createExpense={handleCreate}
          />
        ) : null}
        {tab === "chart" ? (
          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-100">
              Grafikler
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
                Çubuk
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
                Pasta
              </button>
            </div>
            {chartVariant === "bar" ? (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-surface-muted/60 px-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-200">
                    Günlük toplam çubuğu
                  </p>
                  <p className="text-xs text-slate-500">
                    Kapalı: güne göre kategoriler. Açık: güne göre tek toplam.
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
            <h2 className="mb-3 text-lg font-semibold text-slate-100">Liste</h2>
            <div className="mb-4 flex flex-col gap-3 rounded-2xl bg-surface-muted/80 p-3">
              <label className="flex flex-col gap-1 text-xs text-slate-400">
                Kategori
                <select
                  value={listCategoryId === "" ? "" : String(listCategoryId)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setListCategoryId(v === "" ? "" : Number(v));
                  }}
                  className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100"
                >
                  <option value="">Tümü</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs text-slate-400">
                Ara (not veya kategori adı)
                <input
                  type="search"
                  value={listQuery}
                  onChange={(e) => setListQuery(e.target.value)}
                  placeholder="ör. market"
                  autoComplete="off"
                  className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100 placeholder:text-slate-500"
                />
              </label>
            </div>
            <ExpenseList
              expenses={listFiltered}
              allCount={expenses.length}
              onEdit={setEditing}
              onDelete={handleDelete}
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
              ["add", "Ekle"],
              ["chart", "Grafik"],
              ["list", "Liste"],
            ] as const
          ).map(([id, label]) => (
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
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
