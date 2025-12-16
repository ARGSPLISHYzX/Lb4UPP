import { Controller, Post, UseGuards, Req, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request } from 'express';
import * as bcrypt from 'bcrypt';
import { LoginService } from './login.service';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly loginService: LoginService,
  ) {}

  @Post('2fa/setup')
  async setup2fa(@Req() req: Request): Promise<{ qrCodeUrl: string }> {
    // In a real implementation, userId would come from the authenticated session
    // For now, we'll use a mock userId - in practice this would come from JWT or session
    const userId = req['user']?.id || 1; // Placeholder - should come from auth guard
    const qrCodeUrl = await this.authService.setup2fa(userId);
    return { qrCodeUrl };
  }

  @Post('refresh')
  async refresh(@Body('refreshToken') refreshToken: string) {
    if (!refreshToken) {
      throw new Error('Refresh token is required');
    }

    try {
      // Verify the refresh token format/structure
      const decoded = this.authService.decodeRefreshToken(refreshToken);
      const userId = decoded.userId;

      // Fetch user from database
      const user = await this.authService.findUserById(userId);
      if (!user || !user.refreshTokenHash) {
        throw new Error('Invalid refresh token');
      }

      // Verify the refresh token against the stored hash
      const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
      if (!isValid) {
        throw new Error('Invalid refresh token');
      }

      // Generate new tokens
      const newAccessToken = this.authService.generateAccessToken(user);
      const newRefreshToken = this.authService.generateRefreshToken(user);

      // Hash and store the new refresh token
      const newRefreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
      await this.authService.updateRefreshToken(user.id, newRefreshTokenHash);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }

  @Post('login')
  async login(@Body('login') login: string, @Body('password') password: string, @Req() req: Request) {
    const ip = req.ip;
    const result = await this.authService.login(login, password, ip);
    if (result) {
      return result;
    } else {
      throw new Error('Invalid credentials');
    }
  }
}