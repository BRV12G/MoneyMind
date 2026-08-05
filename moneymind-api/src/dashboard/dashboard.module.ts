import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { FinancialPeriodsModule } from '../financial-periods/financial-periods.module';

@Module({
  imports: [FinancialPeriodsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
