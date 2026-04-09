"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DayTotal } from "@/lib/aggregate";
import { formatTry } from "@/lib/format";

type Props = { data: DayTotal[] };

export function DailyChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <p className="rounded-2xl bg-surface-muted px-4 py-8 text-center text-slate-400">
        Grafik için veri yok.
      </p>
    );
  }

  return (
    <div className="h-72 w-full rounded-2xl bg-surface-muted p-2 sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
          <XAxis
            dataKey="label"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            tickFormatter={(v) => `${v}`}
            width={40}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "1px solid #475569",
              borderRadius: "12px",
            }}
            labelFormatter={(_, payload) => {
              const row = payload?.[0]?.payload as DayTotal | undefined;
              return row?.key ?? "";
            }}
            formatter={(value: number | string) => [
              formatTry(Number(value)),
              "Toplam",
            ]}
          />
          <Bar dataKey="total" fill="#38bdf8" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
