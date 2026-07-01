import { BelongsToMany, Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { PartAttributeValue } from '../part_attributes_values/part.attribute.value.entity';
import { PartType } from '../part_types/part.type.entity';
import { PartTypeAttribute } from '../part_type_attributes/part.type.attribute.entity';

@Table
export class Attribute extends Model<Attribute>{
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  })
  declare attribute_id: number

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string

  @BelongsToMany( () => PartType, () => PartTypeAttribute )
  partTypes: PartType[];
}