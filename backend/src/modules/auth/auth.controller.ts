import { Controller, Post, UseGuards, Req, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request } from 'express';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('2fa/setup')
  async setup2fa(@Req() req: Request): Promise<{ qrCodeUrl: string }> {
    // In a real implementation, userId would come from the authenticated session
    // For now, we'll use a mock userId - in practice this would come from JWT or session
    const userId = req['user']?.id || 1; // Placeholder - should come from auth guard
    const qrCodeUrl = await this.authService.setup2fa(userId);
    return { qrCodeUrl };
  }
}