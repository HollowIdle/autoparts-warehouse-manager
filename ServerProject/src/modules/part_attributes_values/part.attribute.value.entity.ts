import { BelongsTo, Column, ForeignKey, Model, PrimaryKey, Table } from 'sequelize-typescript';
import { Part } from '../parts/part.entity';
import { Attribute } from '../attributes/attribute.entity';

@Table
export class PartAttributeValue extends Model<PartAttributeValue>{
  @PrimaryKey
  @ForeignKey(() => Part)
  @Column
  part_id: number;

  @PrimaryKey
  @ForeignKey(() => Attribute)
  @Column
  attribute_id: number;

  @Column
  value: string;

  @BelongsTo(() => Part, { onDelete: 'CASCADE' })
  part: Part;

  @BelongsTo(() => Attribute)
  attribute: Attribute;
}