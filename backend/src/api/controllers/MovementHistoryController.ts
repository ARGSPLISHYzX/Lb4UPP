import { Controller, Get } from '@nestjs/common';
import { StockReportService } from '../services/StockReportService';

@Controller('api')
export class MovementHistoryController {
  constructor(private readonly stockReportService: StockReportService) {}

  @Get('movement-history')
  async getMovementHistory() {
    return await this.stockReportService.getMovementHistory();
  }
}