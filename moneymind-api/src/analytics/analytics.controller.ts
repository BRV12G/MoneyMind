import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private analytics: AnalyticsService) {}

  @Get('income-vs-expense')
  incomeVsExpense(@CurrentUser('id') userId: string, @Query('limit') limit?: string) {
    return this.analytics.incomeVsExpense(userId, limit ? Number(limit) : undefined);
  }

  @Get('expense-breakdown')
  expenseBreakdown(@CurrentUser('id') userId: string, @Query('financialPeriodId') periodId?: string) {
    return this.analytics.expenseBreakdown(userId, periodId);
  }

  @Get('monthly-trend')
  monthlyTrend(@CurrentUser('id') userId: string, @Query('limit') limit?: string) {
    return this.analytics.monthlyTrend(userId, limit ? Number(limit) : undefined);
  }

  @Get('deep-summary')
  deepSummary(@CurrentUser('id') userId: string, @Query('financialPeriodId') periodId?: string) {
    return this.analytics.deepSummary(userId, periodId);
  }
}
