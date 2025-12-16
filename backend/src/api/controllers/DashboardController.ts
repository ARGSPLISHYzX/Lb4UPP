import { Controller, Get, Query, Param } from '@nestjs/common';
import { StockReportService } from '../services/StockReportService';
import { ExpiredReportService } from '../services/ExpiredReportService';

interface RecentMovementQuery {
  hours?: string;
}

@Controller('api')
export class DashboardController {
  constructor(
    private readonly stockReportService: StockReportService,
    private readonly expiredReportService: ExpiredReportService,
  ) {}

  @Get('dashboard/stats')
  async getDashboardStats() {
    // Get the actual stats using the service methods
    const totalStocks = await this.stockReportService.getTotalStocks();
    const expiredBatches = await this.expiredReportService.getExpiredBatchesCount();
    const recentMovements = await this.stockReportService.getRecentMovements(24); // Last 24 hours

    return {
      totalStocks,
      expiredBatches,
      recentMovements,
    };
  }

  @Get('movements/recent')
  async getRecentMovements(@Query() query: RecentMovementQuery) {
    const hours = query.hours ? parseInt(query.hours, 10) : 24;
    
    // This would query the location_history table for recent movements
    const movements = await this.stockReportService.getRecentMovements(hours);
    return { count: movements };
  }
}