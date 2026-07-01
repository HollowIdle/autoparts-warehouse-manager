import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany, HasOne } from 'sequelize-typescript';

import { Part } from '../parts/part.entity';
import { User } from '../users/user.entity';

@Table
export class Transaction extends Model<Transaction>{
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  })
  declare transaction_id: number

  @Column({
    type: DataType.ENUM,
    allowNull: false,
    values: ['delivery','sale','deliveryByAdmin','removal']
  })
  declare transaction_type: string

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW
  })
  declare transaction_date: Date

  @Column({
    type: DataType.INTEGER,
    allowNull: false
  })
  declare quantity: number

  @ForeignKey(() => Part)
  @Column({
    type: DataType.INTEGER,
    allowNull: false
  })
  declare part_id: number

  @ForeignKey(() => Part)
  @Column({
    type: DataType.INTEGER,
    allowNull: false
  })
  declare user_id: number

  @BelongsTo(() => Part, { foreignKey: 'part_id', onDelete: 'CASCADE' })
  part: Part

  @BelongsTo(() => User,{ foreignKey:'user_id' })
  user: User
}