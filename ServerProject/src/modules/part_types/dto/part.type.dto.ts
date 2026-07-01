import { ArrayNotEmpty, IsEmpty, IsNotEmpty } from 'class-validator';
import { IsUniqueArray } from '../../../core/guards/is-unique-array.decorator';

export class PartTypeDto{
  @IsEmpty()
  readonly part_type_id :number

  @IsNotEmpty()
  readonly name :string

  @IsNotEmpty()
  @ArrayNotEmpty()
  @IsUniqueArray({ message: 'Атрибуты не должны содержать дубликаты' })
  readonly attributes :string[]
}