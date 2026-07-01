import { IsEmpty, IsNotEmpty } from 'class-validator';

export class PartTypeAttributeDto{
  @IsEmpty()
  readonly part_type_id :number

  @IsEmpty()
  readonly attribute_id :number

}