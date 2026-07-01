import { IsDate, IsEmpty, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';

enum TransactionType {
  DELIVERY = 'delivery',
  SALE = 'sale',
}

export class TransactionDto{
  @IsEmpty()
  readonly transaction_id :number

  @IsNotEmpty()
  @IsEnum(TransactionType, {
    message: 'TransactionType must be either delivery or sale',
  })
  readonly transaction_type :string

  @IsOptional()
  @IsDate()
  readonly transaction_date : Date

  @IsNotEmpty()
  readonly quantity :number

  @IsNotEmpty()
  readonly part_id :number

  @IsNotEmpty()
  readonly user_id :number

}