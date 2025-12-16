import { Injectable, Logger } from '@nestjs/common';
import { NotificationChannel } from '../models/NotificationChannel';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class TelegramService {
  private logger = new Logger(TelegramService.name);

  async sendMessage(chatId: string, message: string, botToken?: string): Promise<any> {
    // In a real implementation, we would use the node-telegram-bot-api
    // For now, we'll use direct HTTP requests to the Telegram Bot API
    
    if (!botToken) {
      throw new Error('Telegram bot token is required');
    }

    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    const result = await response.json();
    
    if (!result.ok) {
      this.logger.error(`Failed to send Telegram message: ${result.description}`);
      throw new Error(`Failed to send Telegram message: ${result.description}`);
    }

    this.logger.log(`Successfully sent Telegram message to chat ${chatId}`);
    return result;
  }

  async sendNotification(channel: NotificationChannel, message: string, userId?: number): Promise<any> {
    if (!channel.isEnabled) {
      throw new Error(`Notification channel ${channel.name} is not enabled`);
    }

    if (!channel.config || !channel.config.botToken) {
      throw new Error(`Telegram bot token not configured for channel ${channel.id}`);
    }

    if (!channel.config.chatId) {
      throw new Error(`Chat ID not configured for channel ${channel.id}`);
    }

    return await this.sendMessage(
      channel.config.chatId,
      message,
      channel.config.botToken
    );
  }
}