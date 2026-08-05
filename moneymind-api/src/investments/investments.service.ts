import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancialPeriodsService } from '../financial-periods/financial-periods.service';
import { CreateInvestmentDto } from './dto/create-investment.dto';
import { UpdateInvestmentDto } from './dto/update-investment.dto';

@Injectable()
export class InvestmentsService {
  constructor(
    private prisma: PrismaService,
    private periods: FinancialPeriodsService,
  ) {}

  findAll(userId: string, financialPeriodId?: string) {
    return this.prisma.investment.findMany({
      where: { userId, financialPeriodId },
      include: { bank: true, financialPeriod: true },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const inv = await this.prisma.investment.findFirst({ where: { id, userId }, include: { bank: true } });
    if (!inv) throw new NotFoundException('Investment not found');
    return inv;
  }

  private async ensureDefaultInvestmentAccount(tx: any, userId: string) {
    const existing = await tx.bank.findFirst({
      where: { userId, type: 'INVESTMENT', isArchived: false, name: 'Investments' },
    });
    if (existing) return existing;

    return tx.bank.create({
      data: {
        userId,
        name: 'Investments',
        type: 'INVESTMENT',
        balance: 0,
        color: '#8B5CF6',
        icon: 'trending-up',
      } as any,
    });
  }

  private async findFundingAccount(tx: any, userId: string, id: string) {
    const account = await tx.bank.findFirst({ where: { id, userId, isArchived: false } });
    if (!account) throw new NotFoundException('Fund from account not found');
    if (account.type === 'INVESTMENT') {
      throw new BadRequestException('Fund from account must not be an investment account');
    }
    return account;
  }

  private async findInvestmentAccount(tx: any, userId: string, id?: string) {
    return this.ensureDefaultInvestmentAccount(tx, userId);
  }

  async create(userId: string, dto: CreateInvestmentDto) {
    const date = dto.date ? new Date(dto.date) : new Date();
    const period = await this.periods.findForDate(userId, date);

    return this.prisma.$transaction(async (tx) => {
      const fromAccount = await this.findFundingAccount(tx, userId, dto.bankId);
      const toAccount = await this.findInvestmentAccount(tx, userId, dto.fundToBankId);

      const investment = await tx.investment.create({
        data: {
          userId,
          financialPeriodId: period.id,
          bankId: fromAccount.id,
          name: dto.name,
          type: dto.type as any,
          amountInvested: dto.amountInvested,
          date,
          notes: dto.notes,
        },
      });

      await tx.transaction.create({
        data: {
          userId,
          financialPeriodId: period.id,
          type: 'TRANSFER',
          amount: dto.amountInvested,
          description: `Investment transfer: ${dto.name}`,
          date,
          bankFromId: fromAccount.id,
          bankToId: toAccount.id,
        },
      });
      await tx.bank.update({ where: { id: fromAccount.id }, data: { balance: { decrement: dto.amountInvested } } });
      await tx.bank.update({ where: { id: toAccount.id }, data: { balance: { increment: dto.amountInvested } } });

      return investment;
    });
  }

  async update(userId: string, id: string, dto: UpdateInvestmentDto) {
    await this.findOne(userId, id);
    return this.prisma.investment.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type as any,
        notes: dto.notes,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.investment.delete({ where: { id } });
  }

  async summary(userId: string) {
    const investments = await this.prisma.investment.findMany({ where: { userId } });
    const invested = investments.reduce((sum, i) => sum + Number(i.amountInvested), 0);
    return {
      totalInvested: invested,
      currentValue: invested,
      gainLoss: 0,
      gainLossPercent: 0,
      count: investments.length,
    };
  }
}
