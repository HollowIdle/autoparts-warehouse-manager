import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { LocalStrategy } from './local.strategy';
import { JwtStrategy } from './jwt.strategy';
import * as process from 'node:process';
import { SequelizeModule } from '@nestjs/sequelize';
import { Token } from '../tokens/token.entity';
import { TokensService } from '../tokens/tokens.service';
import { TokensModule } from '../tokens/tokens.module';

@Module({
  imports: [
    PassportModule,
    UsersModule,
    TokensModule,
    JwtModule.register({
      secret: process.env.JWTKEY,
      signOptions: { expiresIn: process.env.TOKEN_EXPIRATION },
    }),
  ],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
  ],
  controllers: [AuthController],
})
export class AuthModule {}