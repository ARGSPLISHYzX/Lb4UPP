import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../models/Batch';
import { NotificationService } from './NotificationService';
import { User } from '../models/User';

@Injectable()
export class BatchExpirationService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    private notificationService: NotificationService,
  ) {}

  async updateExpiredStatus(): Promise<void> {
    // Get batches that expired since yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Update all batches where expiry_date < current date
    await this.batchRepository
      .createQueryBuilder('batch')
      .update(Batch)
      .set({ isExpired: true })
      .where('expiry_date < :currentDate AND is_expired = :isExpired', { 
        currentDate: new Date(), 
        isExpired: false 
      })
      .execute();

    // Update all batches where expiry_date >= current date (not expired)
    await this.batchRepository
      .createQueryBuilder()
      .update(Batch)
      .set({ isExpired: false })
      .where('expiry_date >= :currentDate', { currentDate: new Date() })
      .execute();

    // Find newly expired batches (since yesterday)
    const newlyExpiredBatches = await this.batchRepository
      .createQueryBuilder('batch')
      .innerJoin('batch.product', 'product') // Assuming product relation exists
      .where('batch.expiry_date < :currentDate', { currentDate: new Date() })
      .andWhere('batch.created_at >= :yesterday OR batch.updated_at >= :yesterday', { yesterday }) // Check for recent updates
      .getMany();

    // For each expired batch, notify responsible staff
    for (const batch of newlyExpiredBatches) {
      await this.notifyAboutExpiredBatch(batch);
    }
  }

  private async notifyAboutExpiredBatch(batch: Batch): Promise<void> {
    try {
      // Find users responsible for the warehouse where this batch is located
      const users = await this.findWarehouseManagers(batch.warehouseId);
      
      for (const user of users) {
        const message = `Обнаружена просроченная партия!\nТовар: ${batch.product?.name || 'Неизвестный'}\nID партии: ${batch.id}\nСрок годности: ${batch.expiryDate.toISOString().split('T')[0]}`;
        
        // Send notification through enabled channels
        // For now, we'll use a default notification channel ID - in reality, this would be user-specific
        // We'll just log for now since we need a proper way to identify user's notification channel
        console.log(`Should notify user ${user.id} about expired batch ${batch.id}: ${message}`);
        
        // In a real implementation, we would call:
        // await this.notificationService.sendNotification({
        //   channelId: user notification channel id,
        //   userId: user.id,
        //   message: message
        // });
      }
    } catch (error) {
      console.error(`Failed to notify about expired batch ${batch.id}:`, error);
    }
  }

  private async findWarehouseManagers(warehouseId: number): Promise<User[]> {
    // This would depend on your specific role/assignment system
    // For now, finding all users with roles related to warehouse management
    // In a real implementation, this would be more sophisticated
    return await this.batchRepository.query(
      `
      SELECT u.id, u.login, u.role_id
      FROM users u
      WHERE u.role_id IN (
        SELECT r.id FROM roles r WHERE r.name IN ('warehouse_manager', 'operator', 'admin')
      )
      LIMIT 5  -- Just grab some warehouse managers
      `
    );
  }
}