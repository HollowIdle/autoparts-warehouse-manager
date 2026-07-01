import { ArrayNotEmpty, IsEmpty, IsNotEmpty } from 'class-validator';
import { IsUniqueArray } from '../../../core/guards/is-unique-array.decorator';

export class PartCreateDto{
  @IsNotEmpty()
  readonly part_type_id :number

  @IsNotEmpty()
  readonly part_number :string

  @IsNotEmpty()
  readonly name :string

  @IsNotEmpty()
  readonly description :string

  @IsNotEmpty()
  readonly price :number

  @IsNotEmpty()
  readonly supplier_name :string

  @IsNotEmpty()
  readonly quantity :number
}