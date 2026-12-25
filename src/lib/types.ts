/** User-owned expense list row from API. */
export type ExpenseListSummary = {
  id: number;
  name: string;
  currency: string;
  isFavorite: boolean;
  createdAt: string;
  role: "owner" | "viewer" | "contributor";
  canAddExpenses: boolean;
  canManageList: boolean;
  canManageCategories: boolean;
  canManageShares: boolean;
};

export type ListCurrency = "TRY" | "USD" | "EUR" | "GBP";

export type ListShare = {
  id: number;
  listId: number;
  shareeUserId: string;
  /** Resolved from Clerk by the BFF; missing if the lookup failed or the account is gone. */
  shareeEmail?: string;
  role: "viewer" | "contributor";
};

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
  createdByUserId?: string;
  addedByMe: boolean;
};
