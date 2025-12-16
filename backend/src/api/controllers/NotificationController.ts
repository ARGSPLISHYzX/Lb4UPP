import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { NotificationService } from '../services/NotificationService';

interface TestNotificationDto {
  channelId: number;
  userId: number;
}

@Controller('api')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('notifications/test')
  @HttpCode(HttpStatus.OK)
  async sendTestNotification(@Body() request: TestNotificationDto) {
    return await this.notificationService.sendTestNotification(request);
  }
}