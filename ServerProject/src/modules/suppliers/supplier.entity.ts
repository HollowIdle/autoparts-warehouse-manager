import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { Part } from '../parts/part.entity';

@Table
export class Supplier extends Model<Supplier>{
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  })
  declare supplier_id: number

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true
  })
  declare company_name: string

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true
  })
  declare contact_phone: string

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true
  })
  declare contact_email: string

  @HasMany(()=> Part,{foreignKey:'supplier_name', sourceKey:'company_name'})
  part:Part[]
}