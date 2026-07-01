import { Table, Column, Model, ForeignKey, DataType, BelongsTo } from 'sequelize-typescript';
import { User } from '../users/user.entity';

@Table
export class Token extends Model<Token> {
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER })
  user_id: number;

  @Column({ type: DataType.STRING })
  token: string;

  @Column({ type: DataType.DATE })
  expires: Date;

  @BelongsTo(() => User)
  user: User;
}