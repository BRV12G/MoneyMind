import { IsDateString, IsIn, IsNumber, IsOptional, IsPositive, IsString, ValidateIf } from 'class-validator';

export class CreateTransactionDto {
  @IsIn(['INCOME', 'EXPENSE', 'TRANSFER'])
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';

  @IsNumber()
  @IsPositive()
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  // Required for INCOME / EXPENSE
  @ValidateIf((o) => o.type === 'INCOME' || o.type === 'EXPENSE')
  @IsString()
  categoryId?: string;

  @ValidateIf((o) => o.type === 'INCOME' || o.type === 'EXPENSE')
  @IsString()
  bankId?: string;

  // Required for TRANSFER
  @ValidateIf((o) => o.type === 'TRANSFER')
  @IsString()
  bankFromId?: string;

  @ValidateIf((o) => o.type === 'TRANSFER')
  @IsString()
  bankToId?: string;
}
