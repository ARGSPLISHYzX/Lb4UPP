import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../models/Batch';
import { Setting } from '../models/Setting';
import { NotificationService } from './NotificationService';

@Injectable()
export class LowStockMonitorService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Setting)
    private settingRepository: Repository<Setting>,
    private notificationService: NotificationService,
  ) {}

  async checkLowStock(): Promise<void> {
    // Get the low stock threshold from settings
    const setting = await this.settingRepository.findOne({
      where: { key: 'low_stock_threshold' },
    });

    const threshold = setting ? parseInt(setting.value, 10) : 10; // Default to 10 if not set

    // Find batches where quantity is below threshold
    const lowStockBatches = await this.batchRepository
      .createQueryBuilder('batch')
      .innerJoinAndSelect('batch.product', 'product')
      .where('batch.quantity < :threshold', { threshold })
      .andWhere('batch.quantity > 0') // Only items that still have stock
      .getMany();

    // Notify managers for each low-stock item
    for (const batch of lowStockBatches) {
      await this.notifyLowStock(batch, threshold);
    }
  }

  private async notifyLowStock(batch: Batch, threshold: number): Promise<void> {
    try {
      console.log(`Low stock detected: ${batch.product.name} - ${batch.quantity} units remaining (threshold: ${threshold})`);
      
      // In a real implementation, we would find the manager assigned to this product category
      // and send them a notification. For now, we'll just log the event.
      
      // Get the manager for this product category
      const manager = await this.findManagerForCategory(batch.product.category);
      if (manager) {
        const message = `Низкий остаток товара!\nТовар: ${batch.product.name}\nОсталось: ${batch.quantity} шт.\nПорог: ${threshold}`;
        
        // Send notification through the manager's preferred channel
        console.log(`Should notify manager ${manager.id} about low stock of ${batch.product.name}: ${message}`);
      }
    } catch (error) {
      console.error(`Failed to notify about low stock for batch ${batch.id}:`, error);
    }
  }

  private async findManagerForCategory(category: string): Promise<any> {
    // This would find the manager assigned to this product category
    // In a real implementation, this would check a assignments table
    // For now we'll just return a mock manager
    return { id: 1, name: 'Manager' };
  }
}