"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DayCategoryRow, PieSlice } from "@/lib/aggregate";
import { chartCategoryKey } from "@/lib/aggregate";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Category } from "@/lib/types";
import { formatMoney } from "@/lib/format";

const TOTAL_KEY = "total";

const PALETTE = [
  "#38bdf8",
  "#a78bfa",
  "#f472b6",
  "#fbbf24",
  "#34d399",
  "#fb923c",
  "#94a3b8",
  "#22d3ee",
  "#c084fc",
  "#4ade80",
];

const TOTAL_COLOR = "#f59e0b";

export type ChartVariant = "bar" | "pie";

type Props = {
  currency: string;
  variant: ChartVariant;
  /** Çubuk: false = günlük kategori çubukları; true = günlük tek toplam çubuğu */
  barTotalsOnly: boolean;
  barData: DayCategoryRow[];
  pieData: PieSlice[];
  categories: Category[];
};

type PinnedKey = string | null;

function barOpacity(dataKey: string, pinned: PinnedKey): number {
  if (pinned === null) return 1;
  return pinned === dataKey ? 1 : 0.22;
}

function sliceOpacity(categoryId: number, pinned: PinnedKey): number {
  const k = chartCategoryKey(categoryId);
  if (pinned === null) return 1;
  return pinned === k ? 1 : 0.22;
}

function togglePinned(prev: PinnedKey, key: string): PinnedKey {
  return prev === key ? null : key;
}

export function DailyChart({
  currency,
  variant,
  barTotalsOnly,
  barData,
  pieData,
  categories,
}: Props) {
  const { t, tCategory, locale } = useI18n();
  const [pinned, setPinned] = useState<PinnedKey>(null);

  useEffect(() => {
    setPinned(null);
  }, [variant, barTotalsOnly]);

  const sortedCats = useMemo(
    () =>
      [...categories].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.id - b.id,
      ),
    [categories],
  );

  const catColors = useMemo(() => {
    const m = new Map<number, string>();
    sortedCats.forEach((c, i) => {
      m.set(c.id, PALETTE[i % PALETTE.length]!);
    });
    return m;
  }, [sortedCats]);

  const nameFromChartDataKey = useCallback(
    (dataKey: string) => {
      if (!dataKey) return "";
      if (dataKey === TOTAL_KEY) return t("chart.totalSeries");
      const id = Number(dataKey.replace(/^c_/, ""));
      if (!Number.isFinite(id)) return dataKey;
      const cat = sortedCats.find((x) => x.id === id);
      return cat ? tCategory(cat.slug, cat.name) : dataKey;
    },
    [sortedCats, t, tCategory],
  );

  if (sortedCats.length === 0) {
    return (
      <p className="mx-auto max-w-md rounded-2xl bg-surface-muted px-4 py-8 text-center text-sm leading-relaxed text-slate-400">
        {t("chart.noData")}
      </p>
    );
  }

  if (variant === "pie") {
    if (pieData.length === 0) {
      return (
        <p className="rounded-2xl bg-surface-muted px-4 py-8 text-center text-slate-400">
          {t("chart.pieEmpty")}
        </p>
      );
    }

    const pieSum = pieData.reduce((s, p) => s + p.value, 0);

    return (
      <div className="flex flex-col gap-3 rounded-2xl bg-surface-muted p-2">
        <div className="h-64 w-full min-h-0 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="42%"
                outerRadius="78%"
                paddingAngle={2}
                stroke="#0f172a"
                strokeWidth={2}
              >
                {pieData.map((entry) => (
                  <Cell
                    key={entry.categoryId}
                    fill={catColors.get(entry.categoryId) ?? PALETTE[0]}
                    fillOpacity={sliceOpacity(entry.categoryId, pinned)}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #475569",
                  borderRadius: "12px",
                }}
                formatter={(value: number | string) => {
                  const v = Number(value);
                  const pct = pieSum > 0 ? ((v / pieSum) * 100).toFixed(1) : "0";
                  return [
                    `${formatMoney(v, currency, locale)} (${pct}%)`,
                    t("chart.tooltipAmount"),
                  ];
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <p className="px-1 text-center text-[11px] text-slate-500">
          {t("chart.pieHelp")}
        </p>
        <div
          className="flex flex-wrap items-center justify-center gap-2 px-1 pb-1"
          role="list"
        >
          {pieData.map((p) => {
            const dk = chartCategoryKey(p.categoryId);
            const fill = catColors.get(p.categoryId) ?? PALETTE[0]!;
            const selected = pinned === dk;
            return (
              <button
                key={p.categoryId}
                type="button"
                role="listitem"
                aria-pressed={selected}
                className={`flex min-h-touch max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-left text-xs font-medium transition ${
                  selected
                    ? "border-slate-400 bg-slate-800 text-slate-100"
                    : "border-slate-600 bg-surface text-slate-300 hover:border-slate-500"
                }`}
                onClick={() => setPinned((prev) => togglePinned(prev, dk))}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: fill }}
                  aria-hidden
                />
                <span className="truncate">
                  {tCategory(
                    categories.find((c) => c.id === p.categoryId)?.slug,
                    p.name,
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* --- bar --- */
  if (barData.length === 0) {
    return (
      <p className="mx-auto max-w-md rounded-2xl bg-surface-muted px-4 py-8 text-center text-sm leading-relaxed text-slate-400">
        {t("chart.noData")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-surface-muted p-2">
      <div className="h-64 w-full min-h-0 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={barData}
            margin={{ top: 8, right: 4, left: 0, bottom: 4 }}
            barCategoryGap={barTotalsOnly ? "24%" : "18%"}
            barGap={barTotalsOnly ? 0 : 2}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis
              dataKey="label"
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              tickFormatter={(v) => `${v}`}
              width={36}
            />
            <Tooltip
              cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #475569",
                borderRadius: "12px",
              }}
              labelFormatter={(_, payload) => {
                const row = payload?.[0]?.payload as DayCategoryRow | undefined;
                return row?.key ?? "";
              }}
              formatter={(value: number | string, name: string | number) => [
                formatMoney(Number(value), currency, locale),
                nameFromChartDataKey(String(name ?? "")),
              ]}
            />
            {barTotalsOnly ? (
              <Bar
                dataKey={TOTAL_KEY}
                name={TOTAL_KEY}
                fill={TOTAL_COLOR}
                fillOpacity={1}
                radius={[6, 6, 0, 0]}
                maxBarSize={40}
              />
            ) : (
              sortedCats.map((c) => {
                const dk = chartCategoryKey(c.id);
                const fill = catColors.get(c.id) ?? PALETTE[0];
                return (
                  <Bar
                    key={dk}
                    dataKey={dk}
                    name={dk}
                    fill={fill}
                    fillOpacity={barOpacity(dk, pinned)}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={28}
                  />
                );
              })
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {barTotalsOnly ? (
        <p className="px-1 text-center text-[11px] text-slate-500">
          {t("chart.barTotalsHint")}
        </p>
      ) : (
        <p className="px-1 text-center text-[11px] text-slate-500">
          {t("chart.barLegendHelp")}
        </p>
      )}

      {!barTotalsOnly ? (
        <div
          className="flex flex-wrap items-center justify-center gap-2 px-1 pb-1"
          role="list"
        >
          {sortedCats.map((c) => {
            const dk = chartCategoryKey(c.id);
            const fill = catColors.get(c.id) ?? PALETTE[0]!;
            const selected = pinned === dk;
            return (
              <button
                key={c.id}
                type="button"
                role="listitem"
                aria-pressed={selected}
                className={`flex min-h-touch max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-left text-xs font-medium transition ${
                  selected
                    ? "border-slate-400 bg-slate-800 text-slate-100"
                    : "border-slate-600 bg-surface text-slate-300 hover:border-slate-500"
                }`}
                style={{ outlineColor: fill }}
                onClick={() => setPinned((p) => togglePinned(p, dk))}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: fill }}
                  aria-hidden
                />
                <span className="truncate">{tCategory(c.slug, c.name)}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
