import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreatePeriodDto } from './create-period.dto';

export class UpdatePeriodDto extends PartialType(
  OmitType(CreatePeriodDto, ['closePrevious'] as const),
) {}
