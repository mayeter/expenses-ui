"use client";

import { useI18n } from "@/lib/i18n/I18nProvider";

export function ChartLoading() {
  const { t } = useI18n();
  return (
    <div className="flex h-72 items-center justify-center rounded-2xl bg-surface-muted text-slate-400">
      {t("charts.loading")}
    </div>
  );
}
