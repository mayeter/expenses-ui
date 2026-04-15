"use client";

import { useLayoutEffect } from "react";

/**
 * Kök `/` yalnızca `/lists`e geçiş için. Sunucu `redirect()` + Clerk sonrası istemci navigasyonu
 * bazen adres çubuğunu `/`da bırakıp boş ekran bırakabiliyor; tam sayfa yönlendirme bunu giderir.
 */
export default function RootPage() {
  useLayoutEffect(() => {
    const { pathname, search, hash } = window.location;
    if (pathname === "/" || pathname === "") {
      window.location.replace(`/lists${search}${hash}`);
    }
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface">
      <div
        className="h-9 w-9 shrink-0 animate-spin rounded-full border-2 border-slate-600 border-t-accent"
        aria-hidden
      />
    </div>
  );
}
