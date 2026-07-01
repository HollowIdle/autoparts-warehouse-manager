import { IsNotEmpty } from 'class-validator';

export class PartSellDto {

  @IsNotEmpty()
  readonly part_type_name :string

  @IsNotEmpty()
  readonly part_number :string

  @IsNotEmpty()
  readonly quantity :number
}