import { IsHexColor, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

const BANK_TYPES = ['BANK', 'CASH', 'SAVINGS', 'WALLET', 'INVESTMENT', 'GOAL', 'OTHER'];
const INVESTMENT_TYPES = [
  'SIP', 'MUTUAL_FUND', 'STOCK', 'FIXED_DEPOSIT', 'RECURRING_DEPOSIT', 'GOLD', 'CRYPTO', 'OTHER',
];

export class CreateBankDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsOptional()
  @IsIn(BANK_TYPES)
  type?: string;

  @IsOptional()
  @IsHexColor()
  color?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  openingBalance?: number;

  @IsOptional()
  @IsIn(INVESTMENT_TYPES)
  investmentType?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
