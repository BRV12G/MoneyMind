import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancialPeriodsService } from '../financial-periods/financial-periods.service';

@Injectable()
export class DashboardService {
  constructor(
    private prisma: PrismaService,
    private periods: FinancialPeriodsService,
  ) {}

  async summary(userId: string, financialPeriodId?: string) {
    const period = financialPeriodId
      ? await this.periods.findOne(userId, financialPeriodId)
      : await this.periods.findCurrent(userId);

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

    const income = Number(incomeAgg._sum.amount ?? 0);
    const expenses = Number(expenseAgg._sum.amount ?? 0);

    const topCategories = await this.topExpenseCategories(userId, period.id);
    const banks = await this.prisma.bank.findMany({
      where: { userId, isArchived: false },
      orderBy: { createdAt: 'asc' },
    });

    return {
      period,
      income,
      expenses,
      savings: income - expenses,
      savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
      topExpenseCategories: topCategories,
      banks,
      netWorth: banks.reduce((sum, b) => sum + Number(b.balance), 0),
    };
  }

  async topExpenseCategories(userId: string, financialPeriodId: string, limit = 5) {
    const grouped = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId, financialPeriodId, type: 'EXPENSE', categoryId: { not: null } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: limit,
    });

    const categoryIds = grouped.map((g) => g.categoryId).filter(Boolean) as string[];
    const categories = await this.prisma.category.findMany({ where: { id: { in: categoryIds } } });
    const categoryMap = new Map(categories.map((c) => [c.id, c]));

    return grouped.map((g) => {
      const cat = categoryMap.get(g.categoryId!);
      return {
        categoryId: g.categoryId,
        name: cat?.name ?? 'Unknown',
        color: cat?.color ?? '#64748B',
        icon: cat?.icon ?? 'tag',
        amount: Number(g._sum.amount ?? 0),
      };
    });
  }

  /** Monthly history: one row per financial period with income/expense/savings totals. */
  async history(userId: string) {
    const periods = await this.periods.findAll(userId);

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
        const income = Number(incomeAgg._sum.amount ?? 0);
        const expenses = Number(expenseAgg._sum.amount ?? 0);
        return {
          periodId: period.id,
          name: period.name,
          startDate: period.startDate,
          endDate: period.endDate,
          income,
          expenses,
          savings: income - expenses,
        };
      }),
    );

    return rows;
  }
}
