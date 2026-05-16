/** User-owned expense list row from API (`expense_lists`). */
export type ExpenseListSummary = {
  id: number;
  name: string;
  currency: string;
  isFavorite: boolean;
  createdAt: string;
};

export type ListCurrency = "TRY" | "USD" | "EUR" | "GBP";

export type Category = {
  id: number;
  listId?: number;
  name: string;
  slug: string;
  sortOrder: number;
};

export type Expense = {
  id: number;
  userId?: number | null;
  categoryId: number;
  category?: { id: number; name: string; slug: string; deleted?: boolean };
  amount: number;
  currency: string;
  note: string;
  occurredAt: string;
  createdAt: string;
};
