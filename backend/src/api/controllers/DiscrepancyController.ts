import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { DiscrepancyService } from '../services/DiscrepancyService';
import { SystemLogService } from '../services/SystemLogService';

export interface CreateDiscrepancyDto {
  documentId: number;
  userId: number;
  items: Array<{
    productId: number;
    expectedQuantity: number;
    actualQuantity: number;
    batchId?: number;
  }>;
}

@Controller('api/discrepancies')
export class DiscrepancyController {
  constructor(
    private readonly discrepancyService: DiscrepancyService,
    private readonly systemLogService: SystemLogService,
  ) {}

  @Post()
  async recordDiscrepancy(@Body() createDiscrepancyDto: CreateDiscrepancyDto) {
    // Process the discrepancy and save records
    const results = await this.discrepancyService.checkDiscrepancies(
      createDiscrepancyDto.documentId,
      createDiscrepancyDto.items.map(item => ({
        documentItemId: item.productId, // This might need adjustment based on actual document item ID
        actualQuantity: item.actualQuantity,
      }))
    );

    // Log the discrepancy event
    for (const result of results) {
      if (result.hasDiscrepancy) {
        const message = `Incoming discrepancy detected: expected ${result.expectedQuantity}, actual ${result.actualQuantity}, difference: ${result.difference}`;
        await this.systemLogService.logEvent(
          'incoming_discrepancy',
          createDiscrepancyDto.userId,
          message,
          {
            documentId: createDiscrepancyDto.documentId,
            productId: result.productId,
            expectedQuantity: result.expectedQuantity,
            actualQuantity: result.actualQuantity,
            difference: result.difference,
          }
        );
      }
    }

    return {
      message: 'Discrepancy recorded successfully',
      results,
    };
  }
}