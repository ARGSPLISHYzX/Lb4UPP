import { Controller, Get, Query } from '@nestjs/common';
import { StockReportService } from '../services/StockReportService';

interface StockReportQuery {
  warehouseId?: string;
  startDate?: string;
  endDate?: string;
  category?: string;
}

@Controller('api')
export class StockReportController {
  constructor(private readonly stockReportService: StockReportService) {}

  @Get('reports/stock')
  async getStockReport(@Query() query: StockReportQuery) {
    const options = {
      warehouseId: query.warehouseId ? Number(query.warehouseId) : undefined,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      category: query.category,
    };

    return await this.stockReportService.getStockReport(options);
  }
}