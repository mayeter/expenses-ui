export type Category = {
  id: number;
  name: string;
  slug: string;
  sortOrder: number;
};

export type Expense = {
  id: number;
  categoryId: number;
  category?: { id: number; name: string; slug: string };
  amount: number;
  currency: string;
  note: string;
  occurredAt: string;
  createdAt: string;
};
