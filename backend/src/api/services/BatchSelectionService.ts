import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../models/Batch';

@Injectable()
export class BatchSelectionService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
  ) {}

  async getBatchesForProductByFifo(productId: number): Promise<Batch[]> {
    // Get batches for a product ordered by production date (FIFO - First In, First Out)
    return await this.batchRepository
      .createQueryBuilder('batch')
      .where('batch.productId = :productId', { productId })
      .andWhere('batch.quantity > 0') // Only consider batches with quantity > 0
      .orderBy('batch.productionDate', 'ASC')
      .getMany();
  }

  async getFirstBatchForProductByFifo(productId: number): Promise<Batch | null> {
    // Get the first batch for a product based on production date (FIFO)
    return await this.batchRepository
      .createQueryBuilder('batch')
      .where('batch.productId = :productId', { productId })
      .andWhere('batch.quantity > 0') // Only consider batches with quantity > 0
      .orderBy('batch.productionDate', 'ASC')
      .getOne();
  }
}