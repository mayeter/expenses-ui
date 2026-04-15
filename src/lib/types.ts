/** User-owned expense list row from API (`expense_lists`). */
export type ExpenseListSummary = {
  id: number;
  name: string;
  isFavorite: boolean;
  createdAt: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  sortOrder: number;
};

export type Expense = {
  id: number;
  userId?: number | null;
  categoryId: number;
  category?: { id: number; name: string; slug: string };
  amount: number;
  currency: string;
  note: string;
  occurredAt: string;
  createdAt: string;
};
