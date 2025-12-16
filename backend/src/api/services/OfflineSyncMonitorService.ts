import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OfflineOperation } from '../models/OfflineOperation';
import { NotificationService } from '../services/NotificationService';
import { User } from '../models/User';

@Injectable()
export class OfflineSyncMonitorService {
  private readonly logger = new Logger(OfflineSyncMonitorService.name);

  constructor(
    @InjectRepository(OfflineOperation)
    private offlineOperationRepository: Repository<OfflineOperation>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private notificationService: NotificationService,
  ) {}

  @Cron(CronExpression.EVERY_10_MINUTES) // Run every 10 minutes
  async checkUnsynchronizedOperations() {
    this.logger.log('Checking for unsynchronized offline operations...');
    
    try {
      // Find offline operations that haven't been synchronized for more than 10 minutes
      const tenMinutesAgo = new Date();
      tenMinutesAgo.setMinutes(tenMinutesAgo.getMinutes() - 10);

      const unsyncedOperations = await this.offlineOperationRepository
        .createQueryBuilder('offlineOperation')
        .where('offlineOperation.createdAt < :tenMinutesAgo', { tenMinutesAgo })
        .andWhere('offlineOperation.syncedAt IS NULL') // Not yet synced
        .getMany();

      if (unsyncedOperations.length > 0) {
        this.logger.warn(`Found ${unsyncedOperations.length} unsynchronized operations older than 10 minutes`);

        // Find admins to notify
        const adminUsers = await this.userRepository
          .createQueryBuilder('user')
          .innerJoin('user.role', 'role')
          .where('role.name = :roleName', { roleName: 'admin' })
          .getMany();

        for (const admin of adminUsers) {
          // Send notification to each admin
          await this.notificationService.sendNotification(
            admin.id,
            'Оповещение: Синхронизация',
            `Обнаружено ${unsyncedOperations.length} офлайн-операций, которые не синхронизированы более 10 минут. Проверьте систему синхронизации.`,
            'system_alert'
          );
        }
      } else {
        this.logger.log('No unsynchronized operations found older than 10 minutes');
      }
    } catch (error) {
      this.logger.error(`Error checking unsynchronized operations: ${error.message}`, error.stack);
      // We might want to send an error notification to admins if this fails
    }
  }

  // Method to manually trigger check (for testing purposes)
  async manualCheck() {
    await this.checkUnsynchronizedOperations();
  }
}