export type TxType = 'income' | 'expense';

export interface User {
  id: number;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  type: TxType;
}

export interface Transaction {
  id: number;
  type: TxType;
  amount: number;
  note: string;
  date: string; // YYYY-MM-DD
  categoryId: number;
  categoryName: string;
}

export interface TransactionInput {
  type: TxType;
  amount: number;
  note: string;
  date: string;
  categoryId: number;
}

export interface TransactionFilters {
  type: TxType | '';
  categoryId: number | null;
  from: string;
  to: string;
  search: string;
}

export interface Summary {
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryStat {
  name: string;
  total: number;
}

export interface MonthStat {
  month: string; // YYYY-MM
  income: number;
  expense: number;
}
