import { Controller, Get, Query } from '@nestjs/common';
import { ExpiredReportService } from '../services/ExpiredReportService';

interface ExpiredReportQuery {
  warehouseId?: string;
  startDate?: string;
  endDate?: string;
  category?: string;
}

@Controller('api')
export class ExpiredReportController {
  constructor(private readonly expiredReportService: ExpiredReportService) {}

  @Get('reports/expired')
  async getExpiredReport(@Query() query: ExpiredReportQuery) {
    const options = {
      warehouseId: query.warehouseId ? Number(query.warehouseId) : undefined,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      category: query.category,
    };

    return await this.expiredReportService.getExpiredReport(options);
  }
}