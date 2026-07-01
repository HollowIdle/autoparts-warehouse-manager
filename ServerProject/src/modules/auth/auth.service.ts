import { ConflictException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { Token } from '../tokens/token.entity';
import * as crypto from 'crypto';
import { UserDto } from '../users/dto/user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(username: string, pass: string): Promise<any | null> {
    const userEntity = await this.userService.findOneByUsername(username);
    if (!userEntity) {
      return null;
    }

    if (!userEntity.password) {
      return null;
    }

    const match = await this.comparePassword(pass, userEntity.password);
    if (!match) {
      return null;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = userEntity.get({ plain: true });
    return result;
  }

  async login(userFromValidate: any) {
    console.log('[AuthService.login] User from validateUser (plain object):', JSON.stringify(userFromValidate, null, 2));
    if (!userFromValidate || userFromValidate.user_id === undefined || userFromValidate.user_id === null) {
      throw new InternalServerErrorException('User ID missing or invalid after validation');
    }

    const accessToken = await this.generateAccessToken(userFromValidate);
    const refreshTokenData = await this.generateAndSaveRefreshToken(userFromValidate);

    return {
      user: userFromValidate,
      accessToken,
      refreshToken: refreshTokenData.token,
      refreshTokenExpires: refreshTokenData.expires,
    };
  }

  private async generateAndSaveRefreshToken(userPayload: any): Promise<{ token: string; expires: Date }> {
    if (!userPayload || userPayload.user_id === undefined || userPayload.user_id === null) {
      throw new InternalServerErrorException('User ID is undefined or null for refresh token generation in payload');
    }

    await Token.destroy({ where: { user_id: userPayload.user_id } });

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const createdTokenInstance = await Token.create({
      token,
      user_id: userPayload.user_id,
      expires,
    } as any);

    const plainCreatedToken = createdTokenInstance.get({ plain: true });

    if (plainCreatedToken.user_id === undefined || plainCreatedToken.user_id === null) {
      throw new InternalServerErrorException('Failed to save user_id in refresh token');
    }

    return { token: plainCreatedToken.token, expires: plainCreatedToken.expires };
  }

  async refreshToken(oldTokenValue: string): Promise<{ accessToken: string; refreshToken: string; refreshTokenExpires: Date }> {
    if (!oldTokenValue) {
      throw new UnauthorizedException('Отсутствует refresh токен');
    }

    const tokenEntityInstance = await Token.findOne({ where: { token: oldTokenValue } });

    if (!tokenEntityInstance) {
      throw new UnauthorizedException('Refresh токен не найден');
    }

    const plainTokenEntity = tokenEntityInstance.get({ plain: true });

    if (plainTokenEntity.user_id === undefined || plainTokenEntity.user_id === null) {
      await Token.destroy({ where: { id: plainTokenEntity.id } });
      throw new InternalServerErrorException('Corrupted refresh token data: user_id is missing.');
    }

    if (new Date(plainTokenEntity.expires) < new Date()) {
      await Token.destroy({ where: { token: oldTokenValue } });
      throw new UnauthorizedException('Refresh токен истёк');
    }

    const userEntityInstance = await this.userService.findOneById(plainTokenEntity.user_id);
    if (!userEntityInstance) {
      await Token.destroy({ where: { token: oldTokenValue } });
      throw new UnauthorizedException('Не найден пользователь для refresh токена');
    }

    const userPayloadForNewTokens = userEntityInstance.get({ plain: true });

    if (!userPayloadForNewTokens || userPayloadForNewTokens.user_id === undefined || userPayloadForNewTokens.user_id === null) {
      await Token.destroy({ where: { token: oldTokenValue } });
      throw new InternalServerErrorException('User data incomplete after fetching for refresh token');
    }

    await Token.destroy({ where: { token: oldTokenValue } });

    const newAccessToken = await this.generateAccessToken(userPayloadForNewTokens);
    const newRefreshTokenData = await this.generateAndSaveRefreshToken(userPayloadForNewTokens);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshTokenData.token,
      refreshTokenExpires: newRefreshTokenData.expires,
    };
  }

  async logout(userId: number): Promise<void> {
    if (userId === undefined || userId === null) {
      throw new UnauthorizedException('Invalid user ID for logout');
    }
    await Token.destroy({ where: { user_id: userId } });
  }

  public async create(userDto: UserDto): Promise<{ user: any; accessToken: string }> {
    const hashedPassword = await this.hashPassword(userDto.password);

    if(userDto.role === 'admin'){
      console.log("Зашёл в проверку на админа");
      const users = await this.userService.findAll();

      users.forEach(user => {
        if(user.role === 'admin'){
          throw new ConflictException(`Может существовать только один пользователь с ролью 'admin'`);
        }
      })
    }

    const checkUserEmpContract = await this.userService.findOneByEmploymentContract(userDto.numberOfEmploymentContract);
    if (checkUserEmpContract) {
      throw new ConflictException(`Пользователь с данным номер контракта трудоустройства [${userDto.numberOfEmploymentContract}] уже существует`);
    }

    const existingUserByLogin = await this.userService.findOneByUsername(userDto.login);
    if (existingUserByLogin) {
      throw new ConflictException(`Пользователь с логином [${userDto.login}] уже существует`);
    }

    const newUserEntity = await this.userService.create({ ...userDto, password: hashedPassword });
    const plainNewUser = newUserEntity.get({ plain: true });

    const accessToken = await this.generateAccessToken(plainNewUser);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userToReturn } = plainNewUser;

    return { user: userToReturn, accessToken };
  }

  private async generateAccessToken(userPayload: any): Promise<string> {
    if (!userPayload || userPayload.user_id === undefined || userPayload.user_id === null || userPayload.role === undefined) {
      throw new InternalServerErrorException('User identifier or role missing for access token generation');
    }
    const payload = {
      username: userPayload.login,
      user_id: userPayload.user_id,
      role: userPayload.role,
    };
    return this.jwtService.signAsync(payload);
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  private async comparePassword(enteredPassword: string, dbPassword: string): Promise<boolean> {
    return bcrypt.compare(enteredPassword, dbPassword);
  }
}