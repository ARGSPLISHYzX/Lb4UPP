import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Batch } from '../models/Batch';
import { Location } from '../models/Location';
import { LocationHistory } from '../models/LocationHistory';
import { CreateMovementDto } from '../dto/CreateMovementDto';

@Injectable()
export class MovementService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
    @InjectRepository(LocationHistory)
    private locationHistoryRepository: Repository<LocationHistory>,
    private dataSource: DataSource,
  ) {}

  async createMovement(dto: CreateMovementDto): Promise<any> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verify that batch exists
      const batch = await queryRunner.manager.findOne(Batch, {
        where: { id: dto.batchId }
      });
      if (!batch) {
        throw new BadRequestException(`Batch with ID ${dto.batchId} does not exist`);
      }

      // Verify that from location exists
      const fromLocation = await queryRunner.manager.findOne(Location, {
        where: { id: dto.fromLocationId }
      });
      if (!fromLocation) {
        throw new BadRequestException(`From location with ID ${dto.fromLocationId} does not exist`);
      }

      // Verify that to location exists
      const toLocation = await queryRunner.manager.findOne(Location, {
        where: { id: dto.toLocationId }
      });
      if (!toLocation) {
        throw new BadRequestException(`To location with ID ${dto.toLocationId} does not exist`);
      }

      // Update batch location
      batch.locationId = dto.toLocationId;
      await queryRunner.manager.save(batch);

      // Create location history record
      const locationHistory = new LocationHistory();
      locationHistory.batchId = dto.batchId;
      locationHistory.fromLocationId = dto.fromLocationId;
      locationHistory.toLocationId = dto.toLocationId;
      locationHistory.movedAt = new Date();

      await queryRunner.manager.save(locationHistory);

      await queryRunner.commitTransaction();

      return {
        message: 'Movement created successfully',
        batchId: batch.id,
        fromLocationId: dto.fromLocationId,
        toLocationId: dto.toLocationId,
        movedAt: locationHistory.movedAt,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}