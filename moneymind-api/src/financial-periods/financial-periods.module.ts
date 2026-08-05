import { Module } from '@nestjs/common';
import { FinancialPeriodsService } from './financial-periods.service';
import { FinancialPeriodsController } from './financial-periods.controller';

@Module({
  controllers: [FinancialPeriodsController],
  providers: [FinancialPeriodsService],
  exports: [FinancialPeriodsService],
})
export class FinancialPeriodsModule {}
