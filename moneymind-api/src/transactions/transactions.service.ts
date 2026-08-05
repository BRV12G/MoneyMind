import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancialPeriodsService } from '../financial-periods/financial-periods.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { QueryTransactionDto } from './dto/query-transaction.dto';

/**
 * All balance mutations happen inside prisma.$transaction so a crash
 * mid-write can never leave a bank balance out of sync with the ledger.
 */
@Injectable()
export class TransactionsService {
  constructor(
    private prisma: PrismaService,
    private periods: FinancialPeriodsService,
  ) {}

  async findAll(userId: string, query: QueryTransactionDto) {
    return this.prisma.transaction.findMany({
      where: {
        userId,
        financialPeriodId: query.financialPeriodId,
        type: query.type,
        categoryId: query.categoryId,
        ...(query.bankId
          ? { OR: [{ bankId: query.bankId }, { bankFromId: query.bankId }, { bankToId: query.bankId }] }
          : {}),
        ...(query.from || query.to
          ? {
              date: {
                ...(query.from ? { gte: new Date(query.from) } : {}),
                ...(query.to ? { lte: new Date(query.to) } : {}),
              },
            }
          : {}),
      },
      include: { category: true, bank: true, bankFrom: true, bankTo: true },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const tx = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: { category: true, bank: true, bankFrom: true, bankTo: true },
    });
    if (!tx) throw new NotFoundException('Transaction not found');
    return tx;
  }

  async create(userId: string, dto: CreateTransactionDto) {
    this.validate(dto);
    const date = dto.date ? new Date(dto.date) : new Date();
    const period = await this.periods.findForDate(userId, date);

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.transaction.create({
        data: {
          userId,
          financialPeriodId: period.id,
          type: dto.type,
          amount: dto.amount,
          description: dto.description,
          date,
          categoryId: dto.type !== 'TRANSFER' ? dto.categoryId : null,
          bankId: dto.type !== 'TRANSFER' ? dto.bankId : null,
          bankFromId: dto.type === 'TRANSFER' ? dto.bankFromId : null,
          bankToId: dto.type === 'TRANSFER' ? dto.bankToId : null,
        },
      });

      await this.applyBalanceEffect(tx, dto);
      return created;
    });
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    const existing = await this.findOne(userId, id);

    return this.prisma.$transaction(async (tx) => {
      // Reverse the old effect first
      await this.reverseBalanceEffect(tx, existing as any);

      const merged: CreateTransactionDto = {
        type: existing.type as any,
        amount: dto.amount ?? Number(existing.amount),
        description: dto.description ?? existing.description ?? undefined,
        date: dto.date ?? existing.date.toISOString(),
        categoryId: dto.categoryId ?? existing.categoryId ?? undefined,
        bankId: dto.bankId ?? existing.bankId ?? undefined,
        bankFromId: dto.bankFromId ?? existing.bankFromId ?? undefined,
        bankToId: dto.bankToId ?? existing.bankToId ?? undefined,
      };
      this.validate(merged);

      const date = new Date(merged.date!);
      const period = await this.periods.findForDate(userId, date);

      const updated = await tx.transaction.update({
        where: { id },
        data: {
          amount: merged.amount,
          description: merged.description,
          date,
          financialPeriodId: period.id,
          categoryId: merged.type !== 'TRANSFER' ? merged.categoryId : null,
          bankId: merged.type !== 'TRANSFER' ? merged.bankId : null,
          bankFromId: merged.type === 'TRANSFER' ? merged.bankFromId : null,
          bankToId: merged.type === 'TRANSFER' ? merged.bankToId : null,
        },
      });

      await this.applyBalanceEffect(tx, merged);
      return updated;
    });
  }

  async remove(userId: string, id: string) {
    const existing = await this.findOne(userId, id);
    return this.prisma.$transaction(async (tx) => {
      await this.reverseBalanceEffect(tx, existing as any);
      return tx.transaction.delete({ where: { id } });
    });
  }

  private validate(dto: CreateTransactionDto | UpdateTransactionDto & { type?: string }) {
    if (dto.type === 'TRANSFER') {
      if (!dto.bankFromId || !dto.bankToId) {
        throw new BadRequestException('Transfers require bankFromId and bankToId');
      }
      if (dto.bankFromId === dto.bankToId) {
        throw new BadRequestException('Cannot transfer to the same account');
      }
    } else {
      if (!dto.categoryId || !dto.bankId) {
        throw new BadRequestException('Income/expense transactions require categoryId and bankId');
      }
    }
  }

  private async applyBalanceEffect(tx: any, dto: CreateTransactionDto) {
    if (dto.type === 'INCOME') {
      await tx.bank.update({ where: { id: dto.bankId }, data: { balance: { increment: dto.amount } } });
    } else if (dto.type === 'EXPENSE') {
      await tx.bank.update({ where: { id: dto.bankId }, data: { balance: { decrement: dto.amount } } });
    } else if (dto.type === 'TRANSFER') {
      await tx.bank.update({ where: { id: dto.bankFromId }, data: { balance: { decrement: dto.amount } } });
      await tx.bank.update({ where: { id: dto.bankToId }, data: { balance: { increment: dto.amount } } });
    }
  }

  private async reverseBalanceEffect(tx: any, existing: {
    type: string; amount: any; bankId?: string | null; bankFromId?: string | null; bankToId?: string | null;
  }) {
    const amount = Number(existing.amount);
    if (existing.type === 'INCOME' && existing.bankId) {
      await tx.bank.update({ where: { id: existing.bankId }, data: { balance: { decrement: amount } } });
    } else if (existing.type === 'EXPENSE' && existing.bankId) {
      await tx.bank.update({ where: { id: existing.bankId }, data: { balance: { increment: amount } } });
    } else if (existing.type === 'TRANSFER' && existing.bankFromId && existing.bankToId) {
      await tx.bank.update({ where: { id: existing.bankFromId }, data: { balance: { increment: amount } } });
      await tx.bank.update({ where: { id: existing.bankToId }, data: { balance: { decrement: amount } } });
    }
  }
}
