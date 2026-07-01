import { IsNotEmpty } from 'class-validator';

export class PartDeleteDto {

  @IsNotEmpty()
  readonly part_type_name :string

  @IsNotEmpty()
  readonly part_number :string

  @IsNotEmpty()
  readonly supplier_name :string

}