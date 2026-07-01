import { IsEmpty, IsNotEmpty } from 'class-validator';

export class PartAttributeValueDto{
  @IsEmpty()
  readonly part_id :number

  @IsEmpty()
  readonly attribute_id :number

  @IsNotEmpty()
  readonly value :string
}