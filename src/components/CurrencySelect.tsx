"use client";

import { useI18n } from "@/lib/i18n/I18nProvider";
import type { ListCurrency } from "@/lib/types";

type Props = {
  value: ListCurrency;
  onChange: (currency: ListCurrency) => void;
};

export function CurrencySelect({ value, onChange }: Props) {
  const { t } = useI18n();
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as ListCurrency)}
      aria-label={t("lists.currency")}
      className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100"
    >
      <option value="TRY">{t("lists.currencyTRY")}</option>
      <option value="USD">{t("lists.currencyUSD")}</option>
      <option value="EUR">{t("lists.currencyEUR")}</option>
      <option value="GBP">{t("lists.currencyGBP")}</option>
    </select>
  );
}
