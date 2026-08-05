import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { FinancialPeriodsService } from './financial-periods.service';
import { CreatePeriodDto } from './dto/create-period.dto';
import { UpdatePeriodDto } from './dto/update-period.dto';

@Controller('financial-periods')
@UseGuards(JwtAuthGuard)
export class FinancialPeriodsController {
  constructor(private periods: FinancialPeriodsService) {}

  @Get()
  findAll(@CurrentUser('id') userId: string) {
    return this.periods.findAll(userId);
  }

  @Get('current')
  findCurrent(@CurrentUser('id') userId: string) {
    return this.periods.findCurrent(userId);
  }

  @Get(':id')
  findOne(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.periods.findOne(userId, id);
  }

  @Post()
  create(@CurrentUser('id') userId: string, @Body() dto: CreatePeriodDto) {
    return this.periods.create(userId, dto);
  }

  @Patch(':id')
  update(@CurrentUser('id') userId: string, @Param('id') id: string, @Body() dto: UpdatePeriodDto) {
    return this.periods.update(userId, id, dto);
  }
}
