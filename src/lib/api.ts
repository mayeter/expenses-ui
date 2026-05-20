import type { Category, Expense, ExpenseListSummary, ListCurrency, ListShare } from "./types";

function baseUrl(): string {
  const proxy = process.env.NEXT_PUBLIC_API_PROXY_BASE?.replace(/\/$/, "");
  if (proxy) return proxy;
  const direct = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (direct) return direct;
  return "/api/v1";
}

/** With Go root (http...), prefix `/api/`; with BFF base `/api/v1`, append the resource path only. */
function apiPath(resourcePath: string): string {
  const base = baseUrl();
  const path = resourcePath.replace(/^\//, "");
  if (base.startsWith("http://") || base.startsWith("https://")) {
    return `${base}/api/${path}`;
  }
  return `${base}/${path}`;
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `${res.status} ${res.statusText}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export async function fetchExpenseLists(
  scope: "mine" | "shared" = "mine",
): Promise<ExpenseListSummary[]> {
  const q = new URLSearchParams({ scope });
  const res = await fetch(`${apiPath("lists")}?${q}`);
  return handle<ExpenseListSummary[]>(res);
}

export async function fetchExpenseList(id: number): Promise<ExpenseListSummary> {
  const res = await fetch(apiPath(`lists/${id}`));
  return handle<ExpenseListSummary>(res);
}

export async function createExpenseList(body: {
  name: string;
  currency?: ListCurrency;
  isFavorite?: boolean;
}): Promise<ExpenseListSummary> {
  const res = await fetch(apiPath("lists"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<ExpenseListSummary>(res);
}

export async function updateExpenseList(
  id: number,
  body: { name?: string; currency?: ListCurrency; isFavorite?: boolean },
): Promise<ExpenseListSummary> {
  const res = await fetch(apiPath(`lists/${id}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<ExpenseListSummary>(res);
}

export async function deleteExpenseList(id: number): Promise<void> {
  const res = await fetch(apiPath(`lists/${id}`), { method: "DELETE" });
  await handle<void>(res);
}

export async function fetchListCategories(listId: number): Promise<Category[]> {
  const res = await fetch(apiPath(`lists/${listId}/categories`));
  return handle<Category[]>(res);
}

export async function createListCategory(
  listId: number,
  body: { name: string },
): Promise<Category> {
  const res = await fetch(apiPath(`lists/${listId}/categories`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<Category>(res);
}

export async function updateListCategory(
  listId: number,
  categoryId: number,
  body: { name: string },
): Promise<Category> {
  const res = await fetch(apiPath(`lists/${listId}/categories/${categoryId}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<Category>(res);
}

export async function deleteListCategory(
  listId: number,
  categoryId: number,
): Promise<void> {
  const res = await fetch(apiPath(`lists/${listId}/categories/${categoryId}`), {
    method: "DELETE",
  });
  await handle<void>(res);
}

export async function fetchExpenses(
  listId: number,
  from: string,
  to: string,
): Promise<Expense[]> {
  const q = new URLSearchParams({ from, to });
  const res = await fetch(`${apiPath(`lists/${listId}/expenses`)}?${q}`);
  return handle<Expense[]>(res);
}

export async function createExpense(
  listId: number,
  body: {
    amount: number;
    categoryId: number;
    note?: string;
    occurredAt?: string;
  },
): Promise<Expense> {
  const res = await fetch(apiPath(`lists/${listId}/expenses`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<Expense>(res);
}

export async function updateExpense(
  listId: number,
  id: number,
  body: {
    amount?: number;
    categoryId?: number;
    note?: string;
    occurredAt?: string;
  },
): Promise<Expense> {
  const res = await fetch(apiPath(`lists/${listId}/expenses/${id}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<Expense>(res);
}

export async function deleteExpense(listId: number, id: number): Promise<void> {
  const res = await fetch(apiPath(`lists/${listId}/expenses/${id}`), {
    method: "DELETE",
  });
  await handle<void>(res);
}


export async function fetchListShares(listId: number): Promise<ListShare[]> {
  const res = await fetch(apiPath(`lists/${listId}/shares`));
  return handle<ListShare[]>(res);
}

export async function createListShare(
  listId: number,
  body: { shareeUserId: string; role: "viewer" | "contributor" },
): Promise<ListShare> {
  const res = await fetch(apiPath(`lists/${listId}/shares`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<ListShare>(res);
}

export async function updateListShare(
  listId: number,
  shareId: number,
  body: { role: "viewer" | "contributor" },
): Promise<ListShare> {
  const res = await fetch(apiPath(`lists/${listId}/shares/${shareId}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<ListShare>(res);
}

export async function deleteListShare(listId: number, shareId: number): Promise<void> {
  const res = await fetch(apiPath(`lists/${listId}/shares/${shareId}`), {
    method: "DELETE",
  });
  await handle<void>(res);
}
