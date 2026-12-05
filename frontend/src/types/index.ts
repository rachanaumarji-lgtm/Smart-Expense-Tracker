export type TransactionType =
  "INCOME" | "EXPENSE";

export interface User {
  id: string;
  name: string;
  email: string;
  baseCurrency: string;
  timezone: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  isArchived: boolean;
}

export interface Transaction {
  id: string;
  categoryId: string;
  category: Category;
  type: TransactionType;
  amount: string;
  currency: string;
  baseAmount: string;
  baseCurrency: string;
  exchangeRate: string;
  description: string | null;
  date: string;
}

export interface CreateTransactionInput {
  categoryId: string;
  type: TransactionType;
  amount: string;
  currency: string;
  description?: string;
  date: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}