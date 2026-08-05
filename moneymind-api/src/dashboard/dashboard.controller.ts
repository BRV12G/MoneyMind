import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private dashboard: DashboardService) {}

  @Get('summary')
  summary(@CurrentUser('id') userId: string, @Query('financialPeriodId') periodId?: string) {
    return this.dashboard.summary(userId, periodId);
  }

  @Get('history')
  history(@CurrentUser('id') userId: string) {
    return this.dashboard.history(userId);
  }
}
