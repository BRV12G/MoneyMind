import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePeriodDto } from './dto/create-period.dto';
import { UpdatePeriodDto } from './dto/update-period.dto';

/**
 * Financial periods are the heart of Money Mind: instead of tracking a
 * calendar month, we track "salary cycles" — e.g. 7-Jul to 6-Aug — so
 * income/expenses stay grouped with the paycheck that funded them.
 */
@Injectable()
export class FinancialPeriodsService {
  constructor(private prisma: PrismaService) {}

  private parseDate(date: string, endOfDay = false) {
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException('Invalid date');
    }
    if (endOfDay) parsed.setHours(23, 59, 59, 999);
    else parsed.setHours(0, 0, 0, 0);
    return parsed;
  }

  async findForDate(userId: string, date: Date) {
    const period = await this.prisma.financialPeriod.findFirst({
      where: {
        userId,
        startDate: { lte: date },
        endDate: { gte: date },
      },
      orderBy: { startDate: 'desc' },
    });

    if (!period) {
      throw new BadRequestException(
        'No financial period exists for this date. Create a financial period first.',
      );
    }

    return period;
  }

  async findAll(userId: string) {
    return this.prisma.financialPeriod.findMany({
      where: { userId },
      orderBy: { startDate: 'desc' },
    });
  }

  async findCurrent(userId: string) {
    return this.findForDate(userId, new Date());
  }

  async findOne(userId: string, id: string) {
    const period = await this.prisma.financialPeriod.findFirst({ where: { id, userId } });
    if (!period) throw new NotFoundException('Financial period not found');
    return period;
  }

  async create(userId: string, dto: CreatePeriodDto) {
    const startDate = this.parseDate(dto.startDate);
    const endDate = this.parseDate(dto.endDate, true);

    if (startDate > endDate) {
      throw new BadRequestException('Period start date must be before the end date');
    }

    const overlapping = await this.prisma.financialPeriod.findFirst({
      where: {
        userId,
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
    });

    const previousToClose =
      dto.closePrevious &&
      overlapping &&
      overlapping.startDate < startDate &&
      overlapping.endDate >= startDate
        ? overlapping
        : null;

    if (overlapping && !previousToClose) {
      throw new ConflictException(`This period overlaps with "${overlapping.name}"`);
    }

    return this.prisma.$transaction(async (tx) => {
      if (previousToClose) {
        const previousEnd = new Date(startDate);
        previousEnd.setDate(previousEnd.getDate() - 1);
        previousEnd.setHours(23, 59, 59, 999);

        await tx.financialPeriod.update({
          where: { id: previousToClose.id },
          data: { endDate: previousEnd, isClosed: true },
        });
      }

      return tx.financialPeriod.create({
        data: {
          userId,
          name: dto.name,
          startDate,
          endDate,
        },
      });
    });
  }

  async update(userId: string, id: string, dto: UpdatePeriodDto) {
    const existing = await this.findOne(userId, id);
    const startDate = dto.startDate ? this.parseDate(dto.startDate) : existing.startDate;
    const endDate = dto.endDate ? this.parseDate(dto.endDate, true) : existing.endDate;

    if (startDate > endDate) {
      throw new BadRequestException('Period start date must be before the end date');
    }

    const overlapping = await this.prisma.financialPeriod.findFirst({
      where: {
        userId,
        id: { not: id },
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
    });

    if (overlapping) {
      throw new ConflictException(`This period overlaps with "${overlapping.name}"`);
    }

    const outsideTransaction = await this.prisma.transaction.findFirst({
      where: {
        userId,
        financialPeriodId: id,
        OR: [{ date: { lt: startDate } }, { date: { gt: endDate } }],
      },
    });

    if (outsideTransaction) {
      throw new BadRequestException(
        'This period cannot be changed because it would exclude existing transactions.',
      );
    }

    const outsideInvestment = await this.prisma.investment.findFirst({
      where: {
        userId,
        financialPeriodId: id,
        OR: [{ date: { lt: startDate } }, { date: { gt: endDate } }],
      },
    });

    if (outsideInvestment) {
      throw new BadRequestException(
        'This period cannot be changed because it would exclude existing investments.',
      );
    }

    return this.prisma.financialPeriod.update({
      where: { id },
      data: {
        name: dto.name,
        startDate,
        endDate,
      },
    });
  }
}
