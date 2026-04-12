import type { Category, Expense } from "./types";

function baseUrl(): string {
  const proxy = process.env.NEXT_PUBLIC_API_PROXY_BASE?.replace(/\/$/, "");
  if (proxy) return proxy;
  const direct = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (direct) return direct;
  return "/api/v1";
}

/** Go kökü (http...) ise /api/ önekini ekler; BFF (/api/v1) ise sadece resource yolunu ekler. */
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

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(apiPath("categories"));
  return handle<Category[]>(res);
}

export async function fetchExpenses(from: string, to: string): Promise<Expense[]> {
  const q = new URLSearchParams({ from, to });
  const res = await fetch(`${apiPath("expenses")}?${q}`);
  return handle<Expense[]>(res);
}

export async function createExpense(body: {
  amount: number;
  categoryId: number;
  note?: string;
  occurredAt?: string;
}): Promise<Expense> {
  const res = await fetch(apiPath("expenses"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<Expense>(res);
}

export async function updateExpense(
  id: number,
  body: {
    amount?: number;
    categoryId?: number;
    note?: string;
    occurredAt?: string;
  },
): Promise<Expense> {
  const res = await fetch(apiPath(`expenses/${id}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<Expense>(res);
}

export async function deleteExpense(id: number): Promise<void> {
  const res = await fetch(apiPath(`expenses/${id}`), { method: "DELETE" });
  await handle<void>(res);
}
