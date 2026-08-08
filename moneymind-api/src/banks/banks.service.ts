import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBankDto } from './dto/create-bank.dto';
import { UpdateBankDto } from './dto/update-bank.dto';

@Injectable()
export class BanksService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.bank.findMany({
      where: { userId, isArchived: false },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(userId: string, id: string) {
    const bank = await this.prisma.bank.findFirst({ where: { id, userId } });
    if (!bank) throw new NotFoundException('Bank/account not found');
    return bank;
  }

  create(userId: string, dto: CreateBankDto) {
    const openingBalance = dto.openingBalance ?? 0;
    return this.prisma.bank.create({
      data: {
        userId,
        name: dto.name,
        type: (dto.type as any) ?? 'BANK',
        color: dto.color ?? '#6366F1',
        icon: dto.icon ?? 'wallet',
        openingBalance,
        balance: openingBalance,
        investmentType: dto.investmentType as any,
        notes: dto.notes,
      } as any,
    });
  }

  async update(userId: string, id: string, dto: UpdateBankDto) {
    await this.findOne(userId, id);
    return this.prisma.bank.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type as any,
        color: dto.color,
        icon: dto.icon,
        investmentType: dto.investmentType as any,
        notes: dto.notes,
      } as any,
    });
  }

  async archive(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.bank.update({ where: { id }, data: { isArchived: true } });
  }
}
