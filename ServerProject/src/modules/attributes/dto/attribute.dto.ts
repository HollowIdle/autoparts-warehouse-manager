import { IsEmpty, IsNotEmpty } from 'class-validator';
import { HasMany } from 'sequelize-typescript';
import { PartTypeAttribute } from '../../part_type_attributes/part.type.attribute.entity';
import { PartAttributeValue } from '../../part_attributes_values/part.attribute.value.entity';

export class AttributeDto{
  @IsEmpty()
  readonly attribute_id :number

  @IsNotEmpty()
  readonly name :string

  @HasMany(() => PartAttributeValue)
  partAttributesValues: PartAttributeValue[];

  @HasMany(() => PartTypeAttribute)
  partTypeAttributes: PartTypeAttribute[];
}