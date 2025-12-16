import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { BatchService } from '../services/BatchService';
import { CreateBatchDto } from '../dto/CreateBatchDto';
import { Batch } from '../models/Batch';

@Controller('api')
export class BatchController {
  constructor(private readonly batchService: BatchService) {}

  @Post('batches')
  @HttpCode(HttpStatus.CREATED)
  async createBatch(@Body() createBatchDto: CreateBatchDto): Promise<Batch> {
    return this.batchService.create(createBatchDto);
  }
}