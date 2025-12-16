import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../models/Batch';
import { Product } from '../models/Product';

export interface ExpiredReportOptions {
  warehouseId?: number;
  startDate?: Date;
  endDate?: Date;
  category?: string;
}

export interface ExpiredReportItem {
  batchId: number;
  productId: number;
  sku: string;
  name: string;
  expiryDate: Date;
  quantity: number;
}

@Injectable()
export class ExpiredReportService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async getExpiredReport(options: ExpiredReportOptions): Promise<ExpiredReportItem[]> {
    const today = new Date();
    
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .innerJoin('batch.product', 'product')
      .where('batch.expiryDate < :today', { today })
      .select([
        'batch.id AS batchId',
        'product.id AS productId',
        'product.sku AS sku',
        'product.name AS name',
        'batch.expiryDate AS expiryDate',
        'batch.quantity AS quantity',
      ]);

    // Apply filters
    if (options.warehouseId) {
      queryBuilder.andWhere('batch.warehouseId = :warehouseId', { warehouseId: options.warehouseId });
    }

    if (options.category) {
      queryBuilder.andWhere('product.category LIKE :category', { category: `%${options.category}%` });
    }

    if (options.startDate) {
      queryBuilder.andWhere('batch.createdAt >= :startDate', { startDate: options.startDate });
    }

    if (options.endDate) {
      queryBuilder.andWhere('batch.createdAt <= :endDate', { endDate: options.endDate });
    }

    const rawResults = await queryBuilder.getRawMany();

    // Convert raw results to ExpiredReportItem objects
    return rawResults.map(row => ({
      batchId: row.batchId,
      productId: row.productId,
      sku: row.sku,
      name: row.name,
      expiryDate: new Date(row.expiryDate),
      quantity: parseInt(row.quantity, 10),
    }));
  }

  // Method to get count of expired batches
  async getExpiredBatchesCount(): Promise<number> {
    const today = new Date();
    
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .innerJoin('batch.product', 'product')
      .where('batch.expiryDate < :today', { today });

    return await queryBuilder.getCount();
  }
}