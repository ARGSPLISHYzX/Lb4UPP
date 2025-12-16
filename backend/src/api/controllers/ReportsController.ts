import { Controller, Get, Query, Res, StreamableFile } from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from '../services/ReportsService';
import { createReadStream } from 'fs';
import { join } from 'path';

interface InventoryCountQuery {
  warehouseId?: string;
  dateFrom?: string;
  dateTo?: string;
  format?: 'csv' | 'xlsx' | 'pdf';
}

@Controller('api')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('reports/inventory-count')
  async generateInventoryCountFile(
    @Query() query: InventoryCountQuery,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    // Parse query parameters
    const warehouseId = query.warehouseId ? parseInt(query.warehouseId, 10) : undefined;
    const dateFrom = query.dateFrom ? new Date(query.dateFrom) : undefined;
    const dateTo = query.dateTo ? new Date(query.dateTo) : undefined;
    const format = query.format || 'xlsx'; // Default to xlsx format

    // Generate the inventory count file based on the format
    const filePath = await this.reportsService.generateInventoryCountFile({
      warehouseId,
      dateFrom,
      dateTo,
      format,
    });

    // Set response headers based on format
    let contentType: string;
    let fileExtension: string;

    switch (format) {
      case 'csv':
        contentType = 'text/csv';
        fileExtension = '.csv';
        break;
      case 'xlsx':
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        fileExtension = '.xlsx';
        break;
      case 'pdf':
        contentType = 'application/pdf';
        fileExtension = '.pdf';
        break;
      default:
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        fileExtension = '.xlsx';
    }

    res.set({
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="inventory_count${fileExtension}"`,
    });

    // Create a readable stream from the file
    const fileStream = createReadStream(filePath);
    
    return new StreamableFile(fileStream);
  }
}