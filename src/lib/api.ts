import type { Category, Expense } from "./types";

function baseUrl(): string {
  const b = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!b) {
    throw new Error("NEXT_PUBLIC_API_URL is not set (see .env.local)");
  }
  return b;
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
  const res = await fetch(`${baseUrl()}/api/categories`);
  return handle<Category[]>(res);
}

export async function fetchExpenses(from: string, to: string): Promise<Expense[]> {
  const u = new URL(`${baseUrl()}/api/expenses`);
  u.searchParams.set("from", from);
  u.searchParams.set("to", to);
  const res = await fetch(u.toString());
  return handle<Expense[]>(res);
}

export async function createExpense(body: {
  amount: number;
  categoryId: number;
  note?: string;
  occurredAt?: string;
}): Promise<Expense> {
  const res = await fetch(`${baseUrl()}/api/expenses`, {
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
  const res = await fetch(`${baseUrl()}/api/expenses/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handle<Expense>(res);
}

export async function deleteExpense(id: number): Promise<void> {
  const res = await fetch(`${baseUrl()}/api/expenses/${id}`, { method: "DELETE" });
  await handle<void>(res);
}
