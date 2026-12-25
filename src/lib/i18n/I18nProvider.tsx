"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Locale, MessageKey } from "./messages";
import { messages } from "./messages";

const STORAGE_KEY = "expenses-locale";

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: MessageKey) => string;
  /** Localized category label by stable API `slug`; falls back to `apiName` (English from API). */
  tCategory: (slug: string | undefined, apiName: string) => string;
};

const I18nContext = createContext<Ctx | null>(null);

function readStoredLocale(): Locale {
  if (typeof window === "undefined") return "tr";
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw === "en" ? "en" : "tr";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("tr");

  useEffect(() => {
    setLocaleState(readStoredLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "tr";
    document.title = messages[locale]["app.title"];
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback(
    (key: MessageKey) => messages[locale][key] ?? key,
    [locale],
  );

  const tCategory = useCallback(
    (slug: string | undefined, apiName: string) => {
      if (!slug) return apiName;
      const key = `category.${slug}` as MessageKey;
      // Renaming keeps the slug, so only translate while the name is still a built-in one.
      const isBuiltInName =
        apiName === messages.en[key] || apiName === messages.tr[key];
      return isBuiltInName ? messages[locale][key] : apiName;
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, tCategory }),
    [locale, setLocale, t, tCategory],
  );

  return (
    <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
  );
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return ctx;
}
