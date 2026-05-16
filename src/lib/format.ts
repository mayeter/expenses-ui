import type { Locale } from "@/lib/i18n/messages";

function intlTag(locale: Locale): string {
  return locale === "en" ? "en-US" : "tr-TR";
}

export function formatMoney(
  amount: number,
  currency: string,
  locale: Locale = "tr",
): string {
  const code = currency?.trim().toUpperCase() || "TRY";
  try {
    return new Intl.NumberFormat(intlTag(locale), {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return new Intl.NumberFormat(intlTag(locale), {
      style: "currency",
      currency: "TRY",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
}

/** @deprecated use formatMoney */
export function formatTry(amount: number, locale: Locale = "tr"): string {
  return formatMoney(amount, "TRY", locale);
}

export function formatDateTime(iso: string, locale: Locale = "tr"): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(intlTag(locale), {
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}
