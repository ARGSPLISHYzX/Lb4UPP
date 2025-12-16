import { Controller, Post, Body } from '@nestjs/common';
import { SyncService } from '../services/SyncService';

export interface SyncOperationsDto {
  operations: Array<{
    type: string;
    productId?: number;
    batchId?: number;
    locationId?: number;
    quantity: number;
    timestamp: string;
    documentId?: string;
  }>;
}

@Controller('api/sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('operations')
  async syncOperations(@Body() syncDto: SyncOperationsDto) {
    return this.syncService.processSyncOperations(syncDto.operations);
  }
}