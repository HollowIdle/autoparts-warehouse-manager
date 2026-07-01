import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasOne, HasMany } from 'sequelize-typescript';
import { Supplier } from '../suppliers/supplier.entity';
import { PartType } from '../part_types/part.type.entity';
import { Transaction } from '../transactions/transaction.entity';
import { User } from '../users/user.entity';
import { PartAttributeValue } from '../part_attributes_values/part.attribute.value.entity';

@Table
export class Part extends Model<Part>{
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  })
  declare part_id: number

  @ForeignKey(() => PartType)
  @Column({
    type: DataType.INTEGER,
    allowNull: false
  })
  declare part_type_id: number

  @Column({
    type: DataType.STRING,
    allowNull: false
  })
  declare part_number: string

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string

  @Column({
    type: DataType.STRING,
    allowNull: false
  })
  declare description: string

  @Column({
    type: DataType.FLOAT,
    allowNull: false
  })
  declare price: number

  @ForeignKey(() => Supplier)
  @Column({
    type: DataType.STRING,
    allowNull: false
  })
  declare supplier_name: string

  @BelongsTo(() => Supplier,{foreignKey: 'supplier_name', targetKey: 'company_name'})
  supplier: Supplier

  @BelongsTo(() => PartType,{foreignKey:'part_type_id', onDelete: 'CASCADE'})
  partType: PartType

  @HasMany(() => Transaction, { foreignKey: 'part_id' })
  transactions: Transaction[];

  @HasMany(() => PartAttributeValue)
  attributes: PartAttributeValue[];
}