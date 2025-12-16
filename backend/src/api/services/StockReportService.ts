import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, LessThanOrEqual } from 'typeorm';
import { Batch } from '../models/Batch';
import { Product } from '../models/Product';
import { Warehouse } from '../models/Warehouse';
import { Location } from '../models/Location';
import { LocationHistory } from '../models/LocationHistory';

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

export interface MovementHistoryItem {
  movedAt: Date;
  sku: string;
  productName: string;
  fromLocationCode: string;
  toLocationCode: string;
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
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
    @InjectRepository(LocationHistory)
    private locationHistoryRepository: Repository<LocationHistory>,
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

  // Method to get movement history with JOINs
  async getMovementHistory(): Promise<MovementHistoryItem[]> {
    const queryBuilder = this.locationHistoryRepository.createQueryBuilder('location_history')
      .innerJoin('location_history.batch', 'batch')
      .innerJoin('batch.product', 'product')
      .innerJoin('location_history.fromLocation', 'from_location')
      .innerJoin('location_history.toLocation', 'to_location')
      .select([
        'location_history.movedAt as movedAt',
        'product.sku as sku',
        'product.name as productName',
        'from_location.code as fromLocationCode',
        'to_location.code as toLocationCode',
      ]);

    const rawResults = await queryBuilder.getRawMany();

    // Convert raw results to MovementHistoryItem objects
    return rawResults.map(row => ({
      movedAt: new Date(row.movedAt),
      sku: row.sku,
      productName: row.productName,
      fromLocationCode: row.fromLocationCode,
      toLocationCode: row.toLocationCode,
    }));
  }

  // Method to get total stock count across all warehouses
  async getTotalStocks(): Promise<number> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .select('SUM(batch.quantity) AS totalQuantity');

    const result = await queryBuilder.getRawOne();
    return parseInt(result?.totalQuantity || '0', 10);
  }

  // Method to get recent movements within a specified time period
  async getRecentMovements(hours: number = 24): Promise<number> {
    const hoursAgo = new Date();
    hoursAgo.setHours(hoursAgo.getHours() - hours);

    const queryBuilder = this.locationHistoryRepository.createQueryBuilder('location_history')
      .where('location_history.movedAt >= :hoursAgo', { hoursAgo });

    return await queryBuilder.getCount();
  }
}