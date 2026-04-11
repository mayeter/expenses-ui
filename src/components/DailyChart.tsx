"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DayCategoryRow } from "@/lib/aggregate";
import { chartCategoryKey } from "@/lib/aggregate";
import type { Category } from "@/lib/types";
import { formatTry } from "@/lib/format";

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

type Props = {
  data: DayCategoryRow[];
  categories: Category[];
};

type PinnedKey = string | null;

function barOpacity(dataKey: string, pinned: PinnedKey): number {
  if (pinned === null) return 1;
  return pinned === dataKey ? 1 : 0.22;
}

function togglePinned(prev: PinnedKey, key: string): PinnedKey {
  return prev === key ? null : key;
}

function categoryLabel(categories: Category[], dataKey: string): string {
  if (!dataKey) return "";
  if (dataKey === TOTAL_KEY) return "Toplam";
  const id = Number(dataKey.replace(/^c_/, ""));
  if (!Number.isFinite(id)) return dataKey;
  return categories.find((c) => c.id === id)?.name ?? dataKey;
}

export function DailyChart({ data, categories }: Props) {
  const [pinned, setPinned] = useState<PinnedKey>(null);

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

  if (data.length === 0 || sortedCats.length === 0) {
    return (
      <p className="rounded-2xl bg-surface-muted px-4 py-8 text-center text-slate-400">
        Grafik için veri yok.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-surface-muted p-2">
      <div className="h-64 w-full min-h-0 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 4, left: 0, bottom: 4 }}
            barCategoryGap="18%"
            barGap={2}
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
                formatTry(Number(value)),
                categoryLabel(sortedCats, String(name ?? "")),
              ]}
            />
            {sortedCats.map((c) => {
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
            })}
            <Bar
              dataKey={TOTAL_KEY}
              name={TOTAL_KEY}
              fill={TOTAL_COLOR}
              fillOpacity={barOpacity(TOTAL_KEY, pinned)}
              radius={[3, 3, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="px-1 text-center text-[11px] text-slate-500">
        Lejanta tıklayınca o seri sabit kalır; aynısına tekrar tıklayınca hepsi
        normale döner.
      </p>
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
              <span className="truncate">{c.name}</span>
            </button>
          );
        })}
        <button
          type="button"
          role="listitem"
          aria-pressed={pinned === TOTAL_KEY}
          className={`flex min-h-touch items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            pinned === TOTAL_KEY
              ? "border-amber-500/80 bg-amber-950/40 text-amber-100"
              : "border-slate-600 bg-surface text-slate-300 hover:border-amber-700/50"
          }`}
          onClick={() => setPinned((p) => togglePinned(p, TOTAL_KEY))}
        >
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-sm"
            style={{ backgroundColor: TOTAL_COLOR }}
            aria-hidden
          />
          Toplam
        </button>
      </div>
    </div>
  );
}
