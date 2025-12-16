import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../models/Batch';
import { Product } from '../models/Product';
import { Location } from '../models/Location';

export interface StockQueryParams {
  warehouseId?: number;
  productId?: number;
}

export interface StockItem {
  batchId: number;
  productId: number;
  productSku: string;
  productName: string;
  locationCode: string;
  productionDate: Date;
  expiryDate: Date;
  quantity: number;
  isExpired: boolean;
}

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
  ) {}

  async getStocks(params: StockQueryParams): Promise<StockItem[]> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .leftJoinAndSelect('batch.product', 'product')
      .leftJoinAndSelect('batch.location', 'location');

    // Apply filters
    if (params.warehouseId) {
      queryBuilder.andWhere('batch.warehouseId = :warehouseId', { warehouseId: params.warehouseId });
    }
    
    if (params.productId) {
      queryBuilder.andWhere('batch.productId = :productId', { productId: params.productId });
    }

    const batches = await queryBuilder.getMany();

    return batches.map(batch => ({
      batchId: batch.id,
      productId: batch.productId,
      productSku: batch.product.sku,
      productName: batch.product.name,
      locationCode: batch.location.code,
      productionDate: batch.productionDate,
      expiryDate: batch.expiryDate,
      quantity: batch.quantity,
      isExpired: batch.isExpired,
    }));
  }
}