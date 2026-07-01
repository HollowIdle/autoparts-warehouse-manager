import { IsIn, IsInt, IsNotEmpty, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTransactionDto {
  @IsNotEmpty()
  part_id: number;

  @IsNotEmpty()
  user_id: number

  @IsNotEmpty()
  @Type(() => Number)
  @Min(1)
  quantity: number;

  @IsNotEmpty()
  @IsIn(['sale', 'removal'])
  operation_type: string;
}