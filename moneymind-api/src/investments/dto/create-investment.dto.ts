import { IsDateString, IsIn, IsNumber, IsOptional, IsPositive, IsString, MinLength } from 'class-validator';

const INVESTMENT_TYPES = [
  'SIP', 'MUTUAL_FUND', 'STOCK', 'FIXED_DEPOSIT', 'RECURRING_DEPOSIT', 'GOLD', 'CRYPTO', 'OTHER',
];

export class CreateInvestmentDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsIn(INVESTMENT_TYPES)
  type: string;

  @IsNumber()
  @IsPositive()
  amountInvested: number;

  @IsString()
  bankId: string;

  @IsOptional()
  @IsString()
  fundToBankId?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
