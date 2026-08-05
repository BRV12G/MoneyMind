import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { IsNumber, IsOptional, Min } from 'class-validator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { BudgetsService } from './budgets.service';

class SetLimitDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  budgetLimit?: number | null;
}

@Controller('budgets')
@UseGuards(JwtAuthGuard)
export class BudgetsController {
  constructor(private budgets: BudgetsService) {}

  @Get()
  findForPeriod(@CurrentUser('id') userId: string, @Query('financialPeriodId') periodId?: string) {
    return this.budgets.findForPeriod(userId, periodId);
  }

  @Patch(':categoryId')
  setLimit(
    @CurrentUser('id') userId: string,
    @Param('categoryId') categoryId: string,
    @Body() dto: SetLimitDto,
  ) {
    return this.budgets.setLimit(userId, categoryId, dto.budgetLimit);
  }
}
