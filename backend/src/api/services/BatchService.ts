import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../models/Batch';
import { CreateBatchDto } from '../dto/CreateBatchDto';

@Injectable()
export class BatchService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
  ) {}

  async create(createBatchDto: CreateBatchDto): Promise<Batch> {
    const batch = new Batch();
    batch.productId = createBatchDto.productId;
    batch.warehouseId = createBatchDto.warehouseId;
    batch.locationId = createBatchDto.locationId;
    batch.supplier = createBatchDto.supplier;
    batch.productionDate = createBatchDto.productionDate;
    batch.expiryDate = createBatchDto.expiryDate;
    batch.quantity = createBatchDto.quantity;

    return await this.batchRepository.save(batch);
  }
}