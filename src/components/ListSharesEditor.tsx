"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createListShare,
  deleteListShare,
  fetchListShares,
  updateListShare,
} from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import type { ListShare } from "@/lib/types";

/** Plain-text error bodies from the shares endpoint. */
const SHARE_ERRORS: Record<string, MessageKey> = {
  invalid_email: "sharing.errorInvalidEmail",
  user_not_found: "sharing.errorUserNotFound",
  self_share: "sharing.errorSelf",
  lookup_failed: "sharing.errorLookup",
  "user already has access": "sharing.errorAlreadyShared",
};

type Props = {
  listId: number;
};

export function ListSharesEditor({ listId }: Props) {
  const { t } = useI18n();
  const [shares, setShares] = useState<ListShare[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState<"viewer" | "contributor">("contributor");

  const load = useCallback(async () => {
    setErr(null);
    setLoading(true);
    try {
      setShares(await fetchListShares(listId));
    } catch (e) {
      setErr(e instanceof Error ? e.message : t("errors.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [listId, t]);

  useEffect(() => {
    void load();
  }, [load]);

  /** Runs a change and reloads the list; failures stay visible next to the form. */
  async function run(change: () => Promise<unknown>) {
    setErr(null);
    setBusy(true);
    try {
      await change();
      await load();
    } catch (e) {
      const code = e instanceof Error ? e.message : "";
      setErr(t(SHARE_ERRORS[code] ?? "errors.saveFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!value) return;
    await run(async () => {
      await createListShare(listId, { email: value, role });
      setEmail("");
    });
  }

  async function onRoleChange(share: ListShare, newRole: "viewer" | "contributor") {
    await run(() => updateListShare(listId, share.id, { role: newRole }));
  }

  async function onRemove(share: ListShare) {
    if (!confirm(t("sharing.revokeConfirm"))) return;
    await run(() => deleteListShare(listId, share.id));
  }

  return (
    <section className="rounded-2xl border border-slate-700 bg-surface-muted/60 p-3">
      <h2 className="mb-2 text-sm font-semibold text-slate-200">{t("sharing.title")}</h2>
      <p className="mb-3 text-xs leading-relaxed text-slate-500">{t("sharing.hint")}</p>
      {err ? <p className="mb-2 text-sm text-amber-200">{err}</p> : null}
      {loading ? (
        <p className="text-sm text-slate-500">{t("sharing.loading")}</p>
      ) : (
        <>
          {shares.length > 0 ? (
            <ul className="mb-3 flex flex-col gap-2">
              {shares.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-600 px-2 py-2 text-sm"
                >
                  <span className="min-w-0 flex-1 truncate text-slate-200"
                    title={s.shareeEmail ?? s.shareeUserId}>
                    {s.shareeEmail ?? s.shareeUserId}
                  </span>
                  <select
                    value={s.role}
                    onChange={(e) =>
                      void onRoleChange(s, e.target.value as "viewer" | "contributor")
                    }
                    className="rounded-lg border border-slate-600 bg-surface px-2 py-1 text-xs text-slate-100"
                  >
                    <option value="viewer">{t("sharing.roleViewer")}</option>
                    <option value="contributor">{t("sharing.roleContributor")}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void onRemove(s)}
                    className="rounded-lg border border-slate-600 px-2 py-1 text-xs text-slate-400 hover:bg-slate-800"
                  >
                    {t("sharing.revoke")}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-3 text-sm text-slate-500">{t("sharing.empty")}</p>
          )}
          <form onSubmit={onAdd} className="flex flex-col gap-2">
            <input
              type="email"
              required
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("sharing.shareePlaceholder")}
              aria-label={t("sharing.shareePlaceholder")}
              className="min-h-touch rounded-xl border border-slate-600 bg-surface px-3 text-base text-slate-100 placeholder:text-slate-500"
            />
            <div className="flex flex-wrap gap-2">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "viewer" | "contributor")}
                className="min-h-touch flex-1 rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100"
              >
                <option value="viewer">{t("sharing.roleViewer")}</option>
                <option value="contributor">{t("sharing.roleContributor")}</option>
              </select>
              <button
                type="submit"
                disabled={busy}
                className="min-h-touch rounded-xl bg-accent px-4 text-sm font-semibold text-surface disabled:opacity-50"
              >
                {t("sharing.add")}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
