import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancialPeriodsService } from '../financial-periods/financial-periods.service';

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: PrismaService,
    private periods: FinancialPeriodsService,
  ) {}

  /** Income vs expense, one point per financial period (most recent first, reversed for charting). */
  async incomeVsExpense(userId: string, limit = 12) {
    const periods = await this.prisma.financialPeriod.findMany({
      where: { userId },
      orderBy: { startDate: 'desc' },
      take: limit,
    });

    const rows = await Promise.all(
      periods.map(async (period) => {
        const [incomeAgg, expenseAgg] = await Promise.all([
          this.prisma.transaction.aggregate({
            where: { userId, financialPeriodId: period.id, type: 'INCOME' },
            _sum: { amount: true },
          }),
          this.prisma.transaction.aggregate({
            where: { userId, financialPeriodId: period.id, type: 'EXPENSE' },
            _sum: { amount: true },
          }),
        ]);
        return {
          period: period.name,
          startDate: period.startDate,
          income: Number(incomeAgg._sum.amount ?? 0),
          expenses: Number(expenseAgg._sum.amount ?? 0),
        };
      }),
    );

    return rows.reverse();
  }

  /** Expense breakdown by category for a given (or current) period — feeds the pie chart. */
  async expenseBreakdown(userId: string, financialPeriodId?: string) {
    const period = financialPeriodId
      ? await this.periods.findOne(userId, financialPeriodId)
      : await this.periods.findCurrent(userId);

    const grouped = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId, financialPeriodId: period.id, type: 'EXPENSE', categoryId: { not: null } },
      _sum: { amount: true },
    });

    const categoryIds = grouped.map((g) => g.categoryId).filter(Boolean) as string[];
    const categories = await this.prisma.category.findMany({ where: { id: { in: categoryIds } } });
    const categoryMap = new Map(categories.map((c) => [c.id, c]));

    return grouped
      .map((g) => {
        const cat = categoryMap.get(g.categoryId!);
        return {
          categoryId: g.categoryId,
          name: cat?.name ?? 'Unknown',
          color: cat?.color ?? '#64748B',
          value: Number(g._sum.amount ?? 0),
        };
      })
      .sort((a, b) => b.value - a.value);
  }

  /** Savings trend across periods — feeds the line chart. */
  async monthlyTrend(userId: string, limit = 12) {
    const data = await this.incomeVsExpense(userId, limit);
    return data.map((d) => ({
      period: d.period,
      savings: d.income - d.expenses,
    }));
  }

  async deepSummary(userId: string, financialPeriodId?: string) {
    const period = financialPeriodId
      ? await this.periods.findOne(userId, financialPeriodId)
      : await this.periods.findCurrent(userId);

    const transactions = await this.prisma.transaction.findMany({
      where: { userId, financialPeriodId: period.id },
      include: { category: true, bank: true, bankFrom: true, bankTo: true },
      orderBy: { date: 'asc' },
    });

    const incomeTx = transactions.filter((tx) => tx.type === 'INCOME');
    const expenseTx = transactions.filter((tx) => tx.type === 'EXPENSE');
    const transferTx = transactions.filter((tx) => tx.type === 'TRANSFER');
    const investmentTransfers = transferTx.filter((tx) => tx.bankTo?.type === ('INVESTMENT' as any));
    const goalTransfers = transferTx.filter((tx) => tx.bankTo?.type === ('GOAL' as any));
    const internalTransfers = transferTx.filter(
      (tx) => tx.bankTo?.type !== ('INVESTMENT' as any) && tx.bankTo?.type !== ('GOAL' as any),
    );

    const income = this.sum(incomeTx.map((tx) => tx.amount));
    const expenses = this.sum(expenseTx.map((tx) => tx.amount));
    const investments = this.sum(investmentTransfers.map((tx) => tx.amount));
    const goals = this.sum(goalTransfers.map((tx) => tx.amount));
    const internalTransferAmount = this.sum(internalTransfers.map((tx) => tx.amount));

    return {
      period,
      totals: {
        income,
        expenses,
        investments,
        goals,
        internalTransfers: internalTransferAmount,
        savingsAfterAllocations: income - expenses - investments - goals,
      },
      categoryBreakdown: this.groupCategory(expenseTx),
      incomeBreakdown: this.groupCategory(incomeTx),
      accountOutflow: this.groupAccounts([
        ...expenseTx.map((tx) => ({ account: tx.bank, amount: Number(tx.amount) })),
        ...transferTx.map((tx) => ({ account: tx.bankFrom, amount: Number(tx.amount) })),
      ]),
      accountInflow: this.groupAccounts([
        ...incomeTx.map((tx) => ({ account: tx.bank, amount: Number(tx.amount) })),
        ...transferTx.map((tx) => ({ account: tx.bankTo, amount: Number(tx.amount) })),
      ]),
      investmentBreakdown: await this.investmentBreakdown(userId, period.id),
      goalContributions: this.goalContributionBreakdown(goalTransfers),
      dailyCashflow: this.dailyCashflow(transactions),
    };
  }

  private sum(values: unknown[]): number {
    return values.reduce<number>((total, value) => total + Number(value ?? 0), 0);
  }

  private groupCategory(transactions: any[]) {
    const grouped = new Map<string, any>();
    transactions.forEach((tx) => {
      const key = tx.categoryId ?? 'uncategorized';
      const current = grouped.get(key) ?? {
        name: tx.category?.name ?? 'Uncategorized',
        color: tx.category?.color ?? '#64748B',
        amount: 0,
      };
      current.amount += Number(tx.amount);
      grouped.set(key, current);
    });
    return Array.from(grouped.values()).sort((a, b) => b.amount - a.amount);
  }

  private groupAccounts(rows: { account: any; amount: number }[]) {
    const grouped = new Map<string, any>();
    rows.forEach(({ account, amount }) => {
      if (!account) return;
      const current = grouped.get(account.id) ?? {
        name: account.name,
        type: account.type,
        amount: 0,
      };
      current.amount += amount;
      grouped.set(account.id, current);
    });
    return Array.from(grouped.values()).sort((a, b) => b.amount - a.amount);
  }

  private goalContributionBreakdown(transactions: any[]) {
    const grouped = new Map<string, any>();
    transactions.forEach((tx) => {
      const name = (tx.description ?? 'Goal contribution').replace(/^Goal contribution:\s*/i, '');
      const current = grouped.get(name) ?? { goalName: name, amount: 0 };
      current.amount += Number(tx.amount);
      grouped.set(name, current);
    });
    return Array.from(grouped.values()).sort((a, b) => b.amount - a.amount);
  }

  private dailyCashflow(transactions: any[]) {
    const grouped = new Map<string, any>();
    transactions.forEach((tx) => {
      const date = tx.date.toISOString().slice(0, 10);
      const current = grouped.get(date) ?? { date, income: 0, expenses: 0, investments: 0, goals: 0, net: 0 };
      const amount = Number(tx.amount);
      if (tx.type === 'INCOME') current.income += amount;
      else if (tx.type === 'EXPENSE') current.expenses += amount;
      else if (tx.bankTo?.type === ('INVESTMENT' as any)) current.investments += amount;
      else if (tx.bankTo?.type === ('GOAL' as any)) current.goals += amount;
      current.net = current.income - current.expenses - current.investments - current.goals;
      grouped.set(date, current);
    });
    return Array.from(grouped.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  private async investmentBreakdown(userId: string, financialPeriodId: string) {
    const grouped = await this.prisma.investment.groupBy({
      by: ['type'],
      where: { userId, financialPeriodId },
      _sum: { amountInvested: true },
      orderBy: { _sum: { amountInvested: 'desc' } },
    });
    return grouped.map((row) => ({
      investmentType: row.type,
      amount: Number(row._sum.amountInvested ?? 0),
    }));
  }
}
