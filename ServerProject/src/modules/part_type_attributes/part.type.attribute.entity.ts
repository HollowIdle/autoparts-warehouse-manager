import { AfterDestroy, BelongsTo, Column, ForeignKey, Model, PrimaryKey, Table } from 'sequelize-typescript';
import { Attribute } from '../attributes/attribute.entity';
import { PartType } from '../part_types/part.type.entity';

@Table
export class PartTypeAttribute extends Model<PartTypeAttribute>{
  @PrimaryKey
  @ForeignKey(() => PartType)
  @Column
  part_type_id: number;

  @PrimaryKey
  @ForeignKey(() => Attribute)
  @Column
  attribute_id: number;

  @BelongsTo(() => PartType,  { onDelete: 'CASCADE' })
  partType: PartType;

  @BelongsTo(() => Attribute,  { onDelete: 'CASCADE' })
  declare attribute: Attribute;

}