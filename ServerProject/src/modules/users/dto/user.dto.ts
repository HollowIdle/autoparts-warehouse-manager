import { IsNotEmpty, MinLength, IsEnum, IsEmpty } from 'class-validator';

enum Post {
  WAREHOUSE_WORKER = 'работник склада',
  CASHIER = 'кассир',
  ADMIN = 'админ'
}

enum Role {
  ADMIN = 'admin',
  USER = 'worker',
}

export class UserDto {
  @IsEmpty()
  readonly user_id: number

  @IsNotEmpty()
  readonly login: string;

  @IsNotEmpty()
  @MinLength(6)
  readonly password: string;

  @IsNotEmpty()
  readonly name: string;

  @IsNotEmpty()
  readonly surname: string;

  @IsNotEmpty()
  @IsEnum(Post, {
    message: 'пост должен иметь одно из этих значений: работник склада, кассир, админ',
  })
  readonly post: string;

  @IsNotEmpty()
  readonly numberOfEmploymentContract: string;

  @IsNotEmpty()
  @IsEnum(Role, {
    message: 'role must be either admin or user',
  })
  readonly role: string

}