export interface User {
  id: string;
  email: string;
  name: string;
}

export interface FinancialPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isClosed: boolean;
}

export type BankType = 'BANK' | 'CASH' | 'SAVINGS' | 'WALLET' | 'INVESTMENT' | 'GOAL' | 'OTHER';

export interface Bank {
  id: string;
  name: string;
  type: BankType;
  openingBalance: number;
  balance: number;
  color: string;
  icon: string;
  investmentType?: InvestmentType | null;
  notes?: string | null;
  createdAt?: string;
}

export type CategoryType = 'INCOME' | 'EXPENSE';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
  budgetLimit?: number | null;
}

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description?: string | null;
  date: string;
  category?: Category | null;
  bank?: Bank | null;
  bankFrom?: Bank | null;
  bankTo?: Bank | null;
}

export interface DashboardSummary {
  period: FinancialPeriod;
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
  topExpenseCategories: { categoryId: string; name: string; color: string; icon: string; amount: number }[];
  banks: Bank[];
  netWorth: number;
}

export interface BudgetRow {
  categoryId: string;
  categoryName: string;
  color: string;
  icon: string;
  hasLimit: boolean;
  limit: number | null;
  spent: number;
  remaining: number | null;
  percentUsed: number;
  isOverBudget: boolean;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  color: string;
  icon: string;
  targetDate?: string | null;
  notes?: string | null;
  isAchieved: boolean;
}

export type InvestmentType =
  | 'SIP' | 'MUTUAL_FUND' | 'STOCK' | 'FIXED_DEPOSIT'
  | 'RECURRING_DEPOSIT' | 'GOLD' | 'CRYPTO' | 'OTHER';

export interface Investment {
  id: string;
  name: string;
  type: InvestmentType;
  amountInvested: number;
  date: string;
  notes?: string | null;
  bank?: Bank | null;
}
