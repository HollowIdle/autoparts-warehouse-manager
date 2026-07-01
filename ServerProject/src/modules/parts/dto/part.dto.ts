import { IsEmpty, IsNotEmpty } from 'class-validator';

export class PartDto{
  @IsEmpty()
  readonly part_id :number

  @IsNotEmpty()
  readonly part_type_id :number

  @IsNotEmpty()
  readonly part_number :string

  @IsNotEmpty()
  readonly description :string

  @IsNotEmpty()
  readonly price :number

  @IsNotEmpty()
  readonly supplier_name :string
}