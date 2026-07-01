import { IsEmail, IsEmpty, IsNotEmpty, IsPhoneNumber } from 'class-validator';
import { Unique } from 'sequelize-typescript';

export class SupplierDto{
  @IsEmpty()
  readonly supplier_id :number

  @IsNotEmpty()
  readonly company_name :string

  @IsNotEmpty()
  readonly contact_phone :string

  @IsNotEmpty()
  @IsEmail()
  readonly contact_email :string
}