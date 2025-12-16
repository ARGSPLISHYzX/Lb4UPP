import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../models/Batch';

@Injectable()
export class BatchExpirationService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
  ) {}

  async updateExpiredStatus(): Promise<void> {
    // Update all batches where expiry_date < current date
    await this.batchRepository
      .createQueryBuilder()
      .update(Batch)
      .set({ isExpired: true })
      .where('expiry_date < :currentDate', { currentDate: new Date() })
      .andWhere('is_expired = :isExpired', { isExpired: false })
      .execute();

    // Update all batches where expiry_date >= current date (not expired)
    await this.batchRepository
      .createQueryBuilder()
      .update(Batch)
      .set({ isExpired: false })
      .where('expiry_date >= :currentDate', { currentDate: new Date() })
      .execute();
  }
}