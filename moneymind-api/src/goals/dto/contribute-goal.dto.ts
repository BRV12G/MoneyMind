import { IsDateString, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class ContributeGoalDto {
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsString()
  bankId: string;

  @IsOptional()
  @IsString()
  fundToBankId?: string;

  @IsOptional()
  @IsDateString()
  date?: string;
}
