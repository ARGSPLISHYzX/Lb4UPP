import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, LessThanOrEqual } from 'typeorm';
import { Batch } from '../models/Batch';
import { Product } from '../models/Product';
import { Warehouse } from '../models/Warehouse';
import { Location } from '../models/Location';

export interface StockReportOptions {
  warehouseId?: number;
  startDate?: Date;
  endDate?: Date;
  category?: string;
}

export interface StockReportItem {
  productId: number;
  sku: string;
  name: string;
  totalQuantity: number;
  warehouseId: number;
}

@Injectable()
export class StockReportService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
  ) {}

  async getStockReport(options: StockReportOptions): Promise<StockReportItem[]> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .innerJoin('batch.product', 'product')
      .innerJoin('batch.warehouse', 'warehouse')
      .select([
        'product.id AS productId',
        'product.sku AS sku',
        'product.name AS name',
        'SUM(batch.quantity) AS totalQuantity',
        'warehouse.id AS warehouseId',
      ])
      .groupBy('product.id, product.sku, product.name, warehouse.id');

    // Apply filters
    if (options.warehouseId) {
      queryBuilder.andWhere('warehouse.id = :warehouseId', { warehouseId: options.warehouseId });
    }

    if (options.startDate) {
      queryBuilder.andWhere('batch.createdAt >= :startDate', { startDate: options.startDate });
    }

    if (options.endDate) {
      queryBuilder.andWhere('batch.createdAt <= :endDate', { endDate: options.endDate });
    }

    if (options.category) {
      queryBuilder.andWhere('product.category LIKE :category', { category: `%${options.category}%` });
    }

    const rawResults = await queryBuilder.getRawMany();

    // Convert raw results to StockReportItem objects
    return rawResults.map(row => ({
      productId: row.productId,
      sku: row.sku,
      name: row.name,
      totalQuantity: parseInt(row.totalQuantity, 10),
      warehouseId: row.warehouseId,
    }));
  }
}