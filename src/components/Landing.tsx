"use client";

import { useAuth } from "@clerk/nextjs";
import { Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney } from "@/lib/format";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { landingCopy } from "@/lib/i18n/landing";
import { LanguageSwitcher } from "./LanguageSwitcher";

const mono = Geist_Mono({ subsets: ["latin", "latin-ext"] });

type Copy = (typeof landingCopy)["tr"];
type ItemKey = keyof Copy["items"];

const BASE_ITEMS: [ItemKey, number][] = [
  ["groceries", 1240],
  ["power", 860],
  ["dinner", 1450],
];
const EXTRA_ITEMS: [ItemKey, number][] = [
  ["taxi", 320],
  ["cinema", 540],
  ["pharmacy", 275],
];

/** Same order as `categories` in the copy; colors match the in-app charts. */
const SERIES_COLORS = ["#38bdf8", "#f472b6", "#fbbf24", "#a78bfa"];
/** Percent of the chart height per category, Monday to Sunday. */
const WEEK = [
  [30, 0, 8, 0],
  [0, 18, 8, 0],
  [12, 14, 0, 0],
  [0, 22, 8, 0],
  [18, 26, 12, 16],
  [38, 30, 0, 24],
  [10, 34, 0, 0],
];

const MEMBERS = ["deniz@example.com", "ece@example.com", "kaan@example.com"];
const LIST_CURRENCIES = ["TRY", "EUR", "TRY"];
const LIST_TOTALS = [8420, 612.5, 2975];

const primaryButton =
  "inline-flex min-h-touch items-center justify-center rounded-xl bg-accent font-semibold text-surface transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function Receipt({ copy }: { copy: Copy }) {
  const { locale } = useI18n();
  const [added, setAdded] = useState<ItemKey[]>([]);
  const lines = [
    ...BASE_ITEMS,
    ...added.map((key) => EXTRA_ITEMS.find(([k]) => k === key)!),
  ];
  const total = lines.reduce((sum, [, amount]) => sum + amount, 0);

  function toggle(key: ItemKey) {
    setAdded((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="receipt-shadow lg:rotate-2">
        <div
          className={`${mono.className} receipt-edge bg-slate-50 px-6 pb-10 pt-7 text-sm text-slate-900`}
        >
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-lg font-semibold">{copy.receiptTitle}</p>
            <p className="text-xs text-slate-500">{copy.receiptNote}</p>
          </div>
          {/* Room for every line, so the page does not jump while items are added. */}
          <ul className="mt-5 min-h-[13.5rem] border-t-2 border-dashed border-slate-300 pt-3">
            {lines.map(([key, amount]) => (
              <li key={key} className="receipt-line flex h-8 items-center justify-between gap-3">
                <span className="truncate">{copy.items[key]}</span>
                <span className="tabular-nums">{formatMoney(amount, "TRY", locale)}</span>
              </li>
            ))}
          </ul>
          <p
            className="flex items-baseline justify-between gap-3 border-t-2 border-dashed border-slate-300 pt-4 text-xl font-semibold"
            aria-live="polite"
          >
            <span>{copy.receiptTotal}</span>
            <span className="tabular-nums">{formatMoney(total, "TRY", locale)}</span>
          </p>
        </div>
      </div>
      <p className="mt-7 text-sm text-slate-400">{copy.receiptPrompt}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {EXTRA_ITEMS.map(([key]) => {
          const on = added.includes(key);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(key)}
              className={`min-h-touch rounded-xl border px-4 text-sm font-medium transition ${
                on
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-slate-600 text-slate-200 hover:bg-surface-muted"
              }`}
            >
              <span aria-hidden>{on ? "✓ " : "+ "}</span>
              {copy.items[key]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ShareSection({ copy }: { copy: Copy }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:py-28">
      <SectionText title={copy.shareTitle} body={copy.shareBody} />
      <ul className="divide-y divide-slate-700 rounded-2xl bg-surface-muted px-5">
        {MEMBERS.map((email, i) => (
          <li key={email} className="flex items-center justify-between gap-3 py-5">
            <span className="min-w-0 truncate text-slate-100">{email}</span>
            <span
              className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium ${
                i === 0 ? "bg-accent text-surface" : "bg-surface text-slate-300"
              }`}
            >
              {copy.shareRoles[i]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ChartSection({ copy }: { copy: Copy }) {
  return (
    <section className="bg-surface-muted">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionText title={copy.chartTitle} body={copy.chartBody} />
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-300 md:max-w-xs md:justify-end">
            {copy.categories.map((name, i) => (
              <li key={name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: SERIES_COLORS[i] }}
                  aria-hidden
                />
                {name}
              </li>
            ))}
          </ul>
        </div>
        <div role="img" aria-label={copy.chartLabel} className="mt-12">
          <div className="flex h-56 items-end gap-2 border-b border-slate-600 sm:gap-5 md:h-72">
            {WEEK.map((day, d) => (
              <div key={d} className="flex h-full flex-1 flex-col-reverse gap-0.5">
                {day.map((value, i) =>
                  value > 0 ? (
                    <div
                      key={i}
                      className="rounded-sm"
                      style={{ height: `${value}%`, backgroundColor: SERIES_COLORS[i] }}
                    />
                  ) : null,
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2 text-center text-xs text-slate-400 sm:gap-5 sm:text-sm">
            {copy.days.map((day) => (
              <span key={day} className="flex-1">
                {day}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ListsSection({ copy }: { copy: Copy }) {
  const { locale } = useI18n();
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <SectionText title={copy.listsTitle} body={copy.listsBody} />
      <ul className="mt-12 border-t border-slate-700">
        {copy.lists.map((name, i) => (
          <li
            key={name}
            className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-2 border-b border-slate-700 py-6 md:grid-cols-3"
          >
            <span className="text-xl font-semibold text-slate-50 md:text-2xl">{name}</span>
            <span className="order-last col-span-2 text-sm text-slate-400 md:order-none md:col-span-1">
              {copy.listTags[i].join(", ")}
            </span>
            <span className={`${mono.className} text-right text-lg tabular-nums text-accent md:text-2xl`}>
              {formatMoney(LIST_TOTALS[i], LIST_CURRENCIES[i], locale)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="mt-16 grid gap-8 md:grid-cols-3 md:gap-12">
        {copy.details.map(([term, text]) => (
          <div key={term}>
            <dt className="font-semibold text-slate-100">{term}</dt>
            <dd className="mt-2 leading-relaxed text-slate-400">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SectionText({ title, body }: { title: string; body: string }) {
  return (
    <div className="max-w-xl">
      <h2 className="text-balance text-3xl font-bold tracking-tight text-slate-50 md:text-4xl">
        {title}
      </h2>
      <p className="mt-4 text-pretty text-lg leading-relaxed text-slate-400">{body}</p>
    </div>
  );
}

export function Landing() {
  const { t, locale } = useI18n();
  const { isSignedIn } = useAuth();
  const copy = landingCopy[locale];

  // The middleware already redirects signed-in requests. This covers Clerk finishing sign-in with a
  // client-side navigation to `/`, where only a full page load reliably opens the app.
  useEffect(() => {
    if (isSignedIn) window.location.replace("/lists");
  }, [isSignedIn]);

  return (
    <div className="overflow-x-clip">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">
        <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-50">
          <Image src="/billing-icon.png" alt="" width={32} height={32} priority />
          {t("app.title")}
        </span>
        <nav className="flex items-center gap-1 sm:gap-2">
          <div className="mr-2 hidden sm:block">
            <LanguageSwitcher />
          </div>
          <Link
            href="/sign-in"
            className="flex min-h-touch items-center whitespace-nowrap rounded-xl px-3 text-sm font-medium text-slate-200 hover:bg-surface-muted"
          >
            {copy.signIn}
          </Link>
          <Link href="/sign-up" className={`${primaryButton} whitespace-nowrap px-4 text-sm`}>
            {copy.signUp}
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-28 lg:pt-16">
          <div>
            <h1 className="text-balance text-5xl font-bold leading-[1.02] tracking-tighter text-slate-50 sm:text-6xl lg:text-7xl">
              {copy.heroTitle}
            </h1>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-slate-300">
              {copy.heroBody}
            </p>
            <Link href="/sign-up" className={`${primaryButton} mt-8 px-6 py-3.5`}>
              {copy.cta}
            </Link>
          </div>
          <Receipt copy={copy} />
        </section>

        <div className="border-t border-slate-800">
          <ShareSection copy={copy} />
        </div>
        <ChartSection copy={copy} />
        <ListsSection copy={copy} />

        <section className="bg-accent text-surface">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-16 md:flex-row md:items-center md:justify-between md:py-20">
            <h2 className="text-balance text-4xl font-bold tracking-tighter md:text-5xl">
              {copy.closingTitle}
            </h2>
            <div className="shrink-0">
              <Link
                href="/sign-up"
                className="inline-flex min-h-touch items-center rounded-xl bg-surface px-6 py-3.5 font-semibold text-slate-50 transition hover:bg-surface-muted"
              >
                {copy.cta}
              </Link>
              <p className="mt-3 text-sm">
                {copy.haveAccount}{" "}
                <Link href="/sign-in" className="font-semibold underline underline-offset-2">
                  {copy.signIn}
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-8 text-sm text-slate-400">
        <span>{t("app.title")}</span>
        <LanguageSwitcher />
      </footer>
    </div>
  );
}
