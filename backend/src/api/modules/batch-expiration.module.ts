import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BatchExpirationService } from '../services/BatchExpirationService';
import { BatchExpirationCronService } from '../services/BatchExpirationCronService';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Batch } from '../models/Batch';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Batch]),
  ],
  providers: [BatchExpirationService, BatchExpirationCronService],
  exports: [BatchExpirationService],
})
export class BatchExpirationModule {}