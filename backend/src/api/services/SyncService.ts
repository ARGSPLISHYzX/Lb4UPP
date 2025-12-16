import { Injectable } from '@nestjs/common';
import { BatchService } from '../services/BatchService';
import { MovementService } from '../services/MovementService';
import { ProductService } from '../services/ProductService';
import { SystemLogService } from './SystemLogService';
import { NotificationService } from './NotificationService';

export interface SyncOperation {
  type: string; // 'incoming' or 'outgoing'
  productId?: number;
  batchId?: number;
  locationId?: number;
  quantity: number;
  timestamp: string;
  documentId?: string;
}

@Injectable()
export class SyncService {
  constructor(
    private readonly batchService: BatchService,
    private readonly movementService: MovementService,
    private readonly productService: ProductService,
    private readonly systemLogService: SystemLogService,
    private readonly notificationService: NotificationService,
  ) {}

  async processSyncOperations(operations: SyncOperation[]) {
    const results = [];
    const conflictResults = [];

    for (const operation of operations) {
      try {
        let result;
        
        if (operation.type === 'incoming') {
          // Process incoming operation
          result = await this.processIncomingOperation(operation);
        } else if (operation.type === 'outgoing') {
          // Process outgoing operation
          result = await this.processOutgoingOperation(operation);
        } else {
          throw new Error(`Unknown operation type: ${operation.type}`);
        }

        results.push({
          success: true,
          operationId: operation.batchId || operation.productId,
          result: result,
          error: null,
        });
      } catch (error) {
        // Log the conflict in system logs
        await this.systemLogService.logEvent(
          'sync_error',
          0, // In a real implementation, you'd have the user ID
          `Sync error: ${error.message}`,
          {
            operation: operation,
            error: error.message,
            timestamp: new Date(),
          }
        );

        // Send notification to admin about the sync error
        await this.notifySyncError(error, operation);

        conflictResults.push({
          operationId: operation.batchId || operation.productId,
          result: null,
          error: error.message,
          status: 'error',
        });

        results.push({
          success: false,
          operationId: operation.batchId || operation.productId,
          result: null,
          error: error.message,
        });
      }
    }

    const successfulCount = results.filter(r => r.success).length;
    const failedCount = conflictResults.length;

    return {
      totalOperations: operations.length,
      successful: successfulCount,
      failed: failedCount,
      results,
      conflictResults,
    };
  }

  private async processIncomingOperation(operation: SyncOperation) {
    // Check if product exists
    if (operation.productId) {
      const product = await this.productService.findById(operation.productId);
      if (!product) {
        throw new Error(`Product with ID ${operation.productId} not found on server`);
      }
    }

    // Check if batch exists (if provided)
    if (operation.batchId) {
      // In a real implementation, you would check if the batch exists
      // and is still valid
    }

    // This would implement the logic for incoming operations
    // For example, creating batches or updating quantities
    console.log(`Processing incoming operation: ${JSON.stringify(operation)}`);
    return { message: 'Incoming operation processed' };
  }

  private async processOutgoingOperation(operation: SyncOperation) {
    // Check if batch exists and has sufficient quantity
    if (operation.batchId) {
      // In a real implementation, you would check if the batch exists
      // and has enough quantity for the operation
    }

    // This would implement the logic for outgoing operations
    // For example, reducing batch quantities or creating movements
    console.log(`Processing outgoing operation: ${JSON.stringify(operation)}`);
    return { message: 'Outgoing operation processed' };
  }

  private async notifySyncError(error: any, operation: SyncOperation) {
    try {
      // Find admin users to notify
      const adminUsers = await this.findAdminUsers();
      
      for (const adminUser of adminUsers) {
        const message = `Ошибка синхронизации офлайн-операций!\nТип операции: ${operation.type}\nID операции: ${operation.batchId || operation.productId}\nОшибка: ${error.message}`;
        
        console.log(`Should notify admin ${adminUser.id} about sync error: ${message}`);
        
        // In a real implementation, we would use the notification service:
        // await this.notificationService.sendNotificationToUser(adminUser.id, message);
      }
    } catch (notificationError) {
      console.error('Failed to send sync error notification:', notificationError);
    }
  }

  private async findAdminUsers(): Promise<Array<{id: number, name: string}>> {
    // This would query the database for users with admin role
    // For now, we'll return a mock result
    return [{ id: 1, name: 'Admin User' }];
  }
}