export interface CategorySpending {
  categoryId: string;
  name: string;
  color: string;
  amount: string;
  percentage: string;
}

export interface MonthlyTrend {
  month: string;
  label: string;
  income: string;
  expenses: string;
  balance: string;
}

export interface MonthlySummary {
  year: number;
  month: number;
  currency: string;
  timezone: string;

  totalIncome: string;
  totalExpenses: string;
  balance: string;

  savingsRate: string | null;
  transactionCount: number;

  categoryBreakdown: CategorySpending[];
  monthlyTrend: MonthlyTrend[];
}