import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationService } from '../services/NotificationService';
import { NotificationController } from '../controllers/NotificationController';
import { NotificationChannel } from '../models/NotificationChannel';
import { User } from '../models/User';
import { TelegramService } from '../services/TelegramService';

@Module({
  imports: [
    TypeOrmModule.forFeature([NotificationChannel, User]),
  ],
  controllers: [NotificationController],
  providers: [NotificationService, TelegramService],
  exports: [NotificationService, TelegramService],
})
export class NotificationModule {}