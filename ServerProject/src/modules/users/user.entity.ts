import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { Transaction } from '../transactions/transaction.entity';
import {Token} from '../tokens/token.entity'

@Table
export class User extends Model<User> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  })
  declare user_id: number

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true
  })
  declare login: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare password: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare surname: string;

  @Column({
    type: DataType.ENUM,
    values: ['работник склада', 'кассир', 'админ'],
    allowNull: false,
  })
  declare post: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare numberOfEmploymentContract: string;

  @Column({
    type: DataType.ENUM,
    values: ['worker','admin'],
    allowNull: false,
  })
  declare role: string

  @HasMany(() => Transaction, { foreignKey: 'user_id' })
  transaction: Transaction[];

  @HasMany(() => Token)
  tokens: Token[];

}