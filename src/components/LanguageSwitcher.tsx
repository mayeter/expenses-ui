"use client";

import type { Locale } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  function pick(next: Locale) {
    setLocale(next);
  }

  return (
    <div
      className="flex items-center gap-1 rounded-xl bg-surface-muted/90 p-1 ring-1 ring-slate-600"
      role="group"
      aria-label={t("lang.switch")}
    >
      {(["tr", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => pick(code)}
          className={`min-h-touch min-w-[2.75rem] rounded-lg px-2 text-xs font-semibold transition ${
            locale === code
              ? "bg-accent text-surface"
              : "text-slate-400 hover:text-slate-200"
          }`}
          aria-pressed={locale === code}
        >
          {code === "tr" ? t("lang.tr") : t("lang.en")}
        </button>
      ))}
    </div>
  );
}
