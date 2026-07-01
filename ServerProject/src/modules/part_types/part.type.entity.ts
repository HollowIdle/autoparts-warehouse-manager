import { Table, Column, Model, DataType, HasMany, BelongsToMany } from 'sequelize-typescript';
import { Part } from '../parts/part.entity';
import { PartTypeAttribute } from '../part_type_attributes/part.type.attribute.entity';
import { Attribute } from '../attributes/attribute.entity';

@Table
export class PartType extends Model<PartType>{
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  })
  declare part_type_id: number

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true
  })
  declare name: string

  @HasMany(()=> Part,{foreignKey:'part_type_id', sourceKey:'part_type_id'})
  part:Part[]

  @BelongsToMany(() => Attribute, () => PartTypeAttribute)
  attributes: Attribute[];
}