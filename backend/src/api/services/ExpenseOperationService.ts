import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Batch } from '../models/Batch';
import { BatchSelectionService } from './BatchSelectionService';

export interface CreateExpenseOperationDto {
  productId: number;
  quantity: number;
  batchId?: number; // Optional: if provided, use specific batch; otherwise use FIFO
}

@Injectable()
export class ExpenseOperationService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    private batchSelectionService: BatchSelectionService,
    private dataSource: DataSource,
  ) {}

  async createExpenseOperation(dto: CreateExpenseOperationDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let batch: Batch;

      if (dto.batchId) {
        // Use specific batch if provided
        batch = await queryRunner.manager.findOne(Batch, {
          where: { id: dto.batchId, productId: dto.productId }
        });
        if (!batch) {
          throw new BadRequestException(`Batch with ID ${dto.batchId} not found for product ${dto.productId}`);
        }
      } else {
        // Use FIFO selection
        batch = await this.batchSelectionService.getFirstBatchForProductByFifo(dto.productId);
        if (!batch) {
          throw new BadRequestException(`No batches available for product ${dto.productId}`);
        }
      }

      // Check if there's enough quantity in the batch
      if (batch.quantity < dto.quantity) {
        throw new BadRequestException(
          `Not enough quantity in batch ${batch.id}. Available: ${batch.quantity}, Requested: ${dto.quantity}`
        );
      }

      // Update batch quantity
      batch.quantity -= dto.quantity;
      
      // Update isExpired status if needed after quantity change
      const currentDate = new Date();
      if (batch.expiryDate < currentDate) {
        batch.isExpired = true;
      }

      await queryRunner.manager.save(batch);

      await queryRunner.commitTransaction();

      return {
        message: 'Expense operation completed successfully',
        batchId: batch.id,
        remainingQuantity: batch.quantity,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}