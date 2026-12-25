"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createListCategory,
  deleteListCategory,
  fetchListCategories,
  updateListCategory,
} from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Category } from "@/lib/types";

type Props = {
  listId: number;
};

export function ListCategoriesEditor({ listId }: Props) {
  const { t, tCategory } = useI18n();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const load = useCallback(async () => {
    setErr(null);
    setLoading(true);
    try {
      setCategories(await fetchListCategories(listId));
    } catch (e) {
      setErr(e instanceof Error ? e.message : t("errors.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [listId, t]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(change: () => Promise<unknown>) {
    setErr(null);
    try {
      await change();
      await load();
    } catch {
      setErr(t("errors.saveFailed"));
    }
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    await run(async () => {
      await createListCategory(listId, { name });
      setNewName("");
    });
  }

  async function onSaveEdit(id: number) {
    const name = editName.trim();
    if (!name) return;
    await run(async () => {
      await updateListCategory(listId, id, { name });
      setEditingId(null);
    });
  }

  async function onDelete(cat: Category) {
    if (!confirm(t("categories.deleteConfirm"))) return;
    await run(() => deleteListCategory(listId, cat.id));
  }

  return (
    <section className="rounded-2xl border border-slate-700 bg-surface-muted/60 p-3">
      <h2 className="mb-2 text-sm font-semibold text-slate-200">{t("categories.title")}</h2>
      {err ? (
        <p className="mb-2 text-sm text-amber-200">{err}</p>
      ) : null}
      {loading ? (
        <p className="text-sm text-slate-500">{t("categories.loading")}</p>
      ) : (
        <>
          <ul className="mb-3 flex flex-col gap-2">
            {categories.map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-600 bg-surface px-2 py-2"
              >
                {editingId === c.id ? (
                  <>
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="min-h-touch flex-1 rounded-lg border border-slate-600 bg-surface-muted px-2 text-sm text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => void onSaveEdit(c.id)}
                      className="rounded-lg bg-accent px-2 py-1 text-xs font-medium text-surface"
                    >
                      {t("categories.save")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border border-slate-600 px-2 py-1 text-xs text-slate-400"
                    >
                      {t("edit.cancel")}
                    </button>
                  </>
                ) : (
                  <>
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-100">
                      {tCategory(c.slug, c.name)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(c.id);
                        setEditName(tCategory(c.slug, c.name));
                      }}
                      className="rounded-lg border border-slate-600 px-2 py-1 text-xs text-slate-300"
                    >
                      {t("categories.rename")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDelete(c)}
                      className="rounded-lg border border-slate-600 px-2 py-1 text-xs text-slate-400"
                    >
                      {t("lists.delete")}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
          <form onSubmit={onCreate} className="flex flex-col gap-2 sm:flex-row">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t("categories.newPlaceholder")}
              className="min-h-touch flex-1 rounded-xl border border-slate-600 bg-surface px-3 text-sm text-slate-100 placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="min-h-touch rounded-xl bg-accent px-3 text-sm font-semibold text-surface"
            >
              {t("categories.add")}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
