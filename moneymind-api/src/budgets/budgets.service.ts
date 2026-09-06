import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancialPeriodsService } from '../financial-periods/financial-periods.service';

@Injectable()
export class BudgetsService {
  constructor(
    private prisma: PrismaService,
    private periods: FinancialPeriodsService,
  ) {}

  /** One row per EXPENSE category for the given period. Limits are editable on the Budgets screen. */
  async findForPeriod(userId: string, financialPeriodId?: string) {
    const period = financialPeriodId
      ? await this.periods.findOne(userId, financialPeriodId)
      : await this.periods.findCurrent(userId);

    const categories = await this.prisma.category.findMany({
      where: { userId, type: 'EXPENSE', isArchived: false },
      orderBy: { name: 'asc' },
    });

    const spentByCategory = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId, financialPeriodId: period.id, type: 'EXPENSE', categoryId: { not: null } },
      _sum: { amount: true },
    });
    const spentMap = new Map(spentByCategory.map((s) => [s.categoryId, Number(s._sum.amount ?? 0)]));

    const budgets = await this.prisma.budget.findMany({
      where: { userId, financialPeriodId: period.id },
    });
    const budgetMap = new Map(budgets.map((b) => [b.categoryId, Number(b.limit)]));

    return categories.map((c) => {
      const spent = spentMap.get(c.id) ?? 0;
      const limit = budgetMap.get(c.id) ?? null;
      return {
        categoryId: c.id,
        categoryName: c.name,
        color: c.color,
        icon: c.icon,
        hasLimit: limit !== null,
        limit,
        spent,
        remaining: limit === null ? null : limit - spent,
        percentUsed: limit && limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0,
        isOverBudget: limit !== null && spent > limit,
      };
    });
  }

  async setLimit(
    userId: string,
    categoryId: string,
    financialPeriodId: string,
    budgetLimit?: number | null,
  ) {
    const category = await this.prisma.category.findFirst({ where: { id: categoryId } });
    if (!category) throw new NotFoundException('Category not found');
    if (category.userId !== userId) throw new ForbiddenException('You cannot update this category');
    if (category.type !== 'EXPENSE') throw new ForbiddenException('Budgets can only be set on expense categories');

    const period = await this.periods.findOne(userId, financialPeriodId);

    if (budgetLimit === null || budgetLimit === undefined) {
      await this.prisma.budget.deleteMany({
        where: { userId, categoryId, financialPeriodId: period.id },
      });
      return { categoryId, financialPeriodId: period.id, limit: null };
    }

    return this.prisma.budget.upsert({
      where: {
        userId_categoryId_financialPeriodId: {
          userId,
          categoryId,
          financialPeriodId: period.id,
        },
      },
      create: {
        userId,
        categoryId,
        financialPeriodId: period.id,
        limit: budgetLimit,
      },
      update: {
        limit: budgetLimit,
      },
    });
  }
}
