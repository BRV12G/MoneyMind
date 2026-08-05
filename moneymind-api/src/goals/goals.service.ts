import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancialPeriodsService } from '../financial-periods/financial-periods.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { ContributeGoalDto } from './dto/contribute-goal.dto';

@Injectable()
export class GoalsService {
  constructor(
    private prisma: PrismaService,
    private periods: FinancialPeriodsService,
  ) {}

  findAll(userId: string) {
    return this.prisma.goal.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  async findOne(userId: string, id: string) {
    const goal = await this.prisma.goal.findFirst({ where: { id, userId } });
    if (!goal) throw new NotFoundException('Goal not found');
    return goal;
  }

  create(userId: string, dto: CreateGoalDto) {
    return this.prisma.goal.create({
      data: {
        userId,
        name: dto.name,
        targetAmount: dto.targetAmount,
        currentAmount: dto.currentAmount ?? 0,
        color: dto.color ?? '#F59E0B',
        icon: dto.icon ?? 'target',
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
        notes: dto.notes,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateGoalDto) {
    const existing = await this.findOne(userId, id);
    const targetAmount = dto.targetAmount ?? Number(existing.targetAmount);
    const currentAmount = dto.currentAmount ?? Number(existing.currentAmount);

    return this.prisma.goal.update({
      where: { id },
      data: {
        name: dto.name,
        targetAmount: dto.targetAmount,
        currentAmount: dto.currentAmount,
        color: dto.color,
        icon: dto.icon,
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
        notes: dto.notes,
        isAchieved: currentAmount >= targetAmount,
      },
    });
  }

  private async ensureDefaultGoalsAccount(tx: any, userId: string) {
    const existing = await tx.bank.findFirst({
      where: { userId, type: 'GOAL', isArchived: false, name: 'Goals' },
    });
    if (existing) return existing;

    return tx.bank.create({
      data: {
        userId,
        name: 'Goals',
        type: 'GOAL',
        balance: 0,
        color: '#F59E0B',
        icon: 'target',
      } as any,
    });
  }

  private async findFundingAccount(tx: any, userId: string, id: string) {
    const account = await tx.bank.findFirst({ where: { id, userId, isArchived: false } });
    if (!account) throw new NotFoundException('Fund from account not found');
    if (account.type === 'GOAL') {
      throw new BadRequestException('Fund from account must not be a goal account');
    }
    return account;
  }

  private async findGoalAccount(tx: any, userId: string, id?: string) {
    if (!id) return this.ensureDefaultGoalsAccount(tx, userId);

    const account = await tx.bank.findFirst({ where: { id, userId, isArchived: false } });
    if (!account) throw new NotFoundException('Fund to account not found');
    if (account.type !== 'GOAL') {
      throw new BadRequestException('Fund to account must be a goal account');
    }
    return account;
  }

  async contribute(userId: string, id: string, dto: ContributeGoalDto) {
    const goal = await this.findOne(userId, id);
    const date = dto.date ? new Date(dto.date) : new Date();
    const period = await this.periods.findForDate(userId, date);

    return this.prisma.$transaction(async (tx) => {
      const fromAccount = await this.findFundingAccount(tx, userId, dto.bankId);
      const toAccount = await this.findGoalAccount(tx, userId, dto.fundToBankId);
      const amount = dto.amount;
      const newAmount = Number(goal.currentAmount) + amount;

      await tx.transaction.create({
        data: {
          userId,
          financialPeriodId: period.id,
          type: 'TRANSFER',
          amount,
          description: `Goal contribution: ${goal.name}`,
          date,
          bankFromId: fromAccount.id,
          bankToId: toAccount.id,
        },
      });

      await tx.bank.update({ where: { id: fromAccount.id }, data: { balance: { decrement: amount } } });
      await tx.bank.update({ where: { id: toAccount.id }, data: { balance: { increment: amount } } });

      return tx.goal.update({
        where: { id },
        data: {
          currentAmount: newAmount,
          isAchieved: newAmount >= Number(goal.targetAmount),
        },
      });
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.goal.delete({ where: { id } });
  }
}
