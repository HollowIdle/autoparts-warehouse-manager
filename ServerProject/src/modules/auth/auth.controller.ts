import { Controller, Body, Post, UseGuards, Request, Req, Res, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { UserDto } from '../users/dto/user.dto';
import { DoesUserExist } from '../../core/guards/doesUserExist.guard';
import { response } from 'express';
import * as process from 'node:process';
import { Response, Request as ExpressRequest } from 'express';
import { RolesGuard } from '../../core/guards/roles.guard';
import { Roles } from '../../core/decorators/roles.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @UseGuards(AuthGuard('local'))
  @Post('login')
  async login(@Request() req, @Res({ passthrough: true }) response: Response) {
    const loginData = await this.authService.login(req.user);

    response.cookie('refresh_token', loginData.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/api/v1/auth/refresh',
      expires: loginData.refreshTokenExpires,
      sameSite: 'lax'
    })

    return {
      user: loginData.user,
      accessToken: loginData.accessToken
    };
  }

  @UseGuards(DoesUserExist, AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @Post('signup')
  async signUp(@Body() user: UserDto) {
    return await this.authService.create(user);
  }

  @Post('refresh')
  async refresh(@Req() req: ExpressRequest, @Res({ passthrough: true }) response: Response) {
    const refreshTokenFromCookie = req.cookies['refresh_token'];

    if(!refreshTokenFromCookie){
      throw new UnauthorizedException('Refresh токен не найден в куки');
    }

    const result = await this.authService.refreshToken(refreshTokenFromCookie);

    response.cookie('refresh_token', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/api/v1/auth/refresh',
      expires: result.refreshTokenExpires,
      sameSite: 'lax'
    })

    return { accessToken: result.accessToken };
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  async logout(@Request() req, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(req.user.user_id);

    response.clearCookie('refresh_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/api/v1/auth/refresh',
      sameSite: 'lax'
    })
    return {message: 'Успешный Logout'}
  }
}