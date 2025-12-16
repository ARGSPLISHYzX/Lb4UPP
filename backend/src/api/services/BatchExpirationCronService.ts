import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BatchExpirationService } from '../services/BatchExpirationService';

@Injectable()
export class BatchExpirationCronService {
  constructor(private readonly batchExpirationService: BatchExpirationService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleCron() {
    console.log('Running batch expiration update job at:', new Date().toISOString());
    await this.batchExpirationService.updateExpiredStatus();
  }
}