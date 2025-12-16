import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationChannel } from '../models/NotificationChannel';
import { User } from '../models/User';
import { TelegramService } from './TelegramService';

export interface NotificationRequest {
  channelId: number;
  userId: number;
}

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(NotificationChannel)
    private notificationChannelRepository: Repository<NotificationChannel>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private telegramService: TelegramService, // We'll create this later
  ) {}

  async sendTestNotification(request: NotificationRequest): Promise<any> {
    // Find the notification channel
    const channel = await this.notificationChannelRepository.findOne({
      where: { id: request.channelId, isEnabled: true },
    });

    if (!channel) {
      throw new Error(`Notification channel with ID ${request.channelId} not found or disabled`);
    }

    // Find the user
    const user = await this.userRepository.findOne({
      where: { id: request.userId },
    });

    if (!user) {
      throw new Error(`User with ID ${request.userId} not found`);
    }

    // Prepare test message
    const message = 'Тестовое сообщение от системы';

    // Send notification based on channel type
    let result;
    switch (channel.name.toLowerCase()) {
      case 'telegram':
        result = await this.telegramService.sendMessage(
          channel.config.chatId, // Assuming config contains chatId
          message
        );
        break;
      case 'email':
        // Would implement email sending
        // For now, we'll simulate sending an email
        result = { success: true, method: 'email', recipient: channel.config.email };
        break;
      case 'sms':
        // Would implement SMS sending (using a provider like Twilio)
        // For now, we'll simulate sending an SMS
        result = { success: true, method: 'sms', recipient: channel.config.phoneNumber };
        break;
      default:
        throw new Error(`Unsupported channel type: ${channel.name}`);
    }

    return {
      success: true,
      message: 'Test notification sent successfully',
      channel: channel.name,
      userId: user.id,
      result,
    };
  }
}