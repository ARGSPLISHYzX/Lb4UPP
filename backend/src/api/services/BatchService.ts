import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Batch } from '../models/Batch';
import { CreateBatchDto } from '../dto/CreateBatchDto';
import { Product } from '../models/Product';
import { Warehouse } from '../models/Warehouse';
import { Location } from '../models/Location';
import { SerialNumber } from '../models/SerialNumber';

@Injectable()
export class BatchService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
    @InjectRepository(SerialNumber)
    private serialNumberRepository: Repository<SerialNumber>,
    private dataSource: DataSource,
  ) {}

  async create(createBatchDto: CreateBatchDto): Promise<Batch> {
    // Verify that product exists
    const product = await this.productRepository.findOne({
      where: { id: createBatchDto.productId }
    });
    if (!product) {
      throw new BadRequestException(`Product with ID ${createBatchDto.productId} does not exist`);
    }

    // Verify that warehouse exists
    const warehouse = await this.warehouseRepository.findOne({
      where: { id: createBatchDto.warehouseId }
    });
    if (!warehouse) {
      throw new BadRequestException(`Warehouse with ID ${createBatchDto.warehouseId} does not exist`);
    }

    // Verify that location exists
    const location = await this.locationRepository.findOne({
      where: { id: createBatchDto.locationId }
    });
    if (!location) {
      throw new BadRequestException(`Location with ID ${createBatchDto.locationId} does not exist`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Create the batch
      const batch = new Batch();
      batch.productId = createBatchDto.productId;
      batch.warehouseId = createBatchDto.warehouseId;
      batch.locationId = createBatchDto.locationId;
      batch.supplier = createBatchDto.supplier;
      batch.productionDate = createBatchDto.productionDate;
      batch.expiryDate = createBatchDto.expiryDate;
      batch.quantity = createBatchDto.quantity;

      const savedBatch = await queryRunner.manager.save(batch);

      // Handle serial numbers if provided
      if (createBatchDto.serialNumbers && createBatchDto.serialNumbers.length > 0) {
        for (const serialNumberValue of createBatchDto.serialNumbers) {
          // Check if serial number already exists
          const existingSerial = await this.serialNumberRepository.findOne({
            where: { value: serialNumberValue }
          });
          
          if (existingSerial) {
            throw new BadRequestException(`Serial number ${serialNumberValue} already exists`);
          }

          const serialNumber = new SerialNumber();
          serialNumber.batchId = savedBatch.id;
          serialNumber.value = serialNumberValue;
          
          await queryRunner.manager.save(serialNumber);
        }
      }

      await queryRunner.commitTransaction();
      return savedBatch;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}