import { Controller, Get, Query, Res } from '@nestjs/common';
import { ExcelExportService } from '../services/ExcelExportService';
import { Response } from 'express';
import * as path from 'path';

interface ExcelExportQuery {
  warehouseId?: string;
  startDate?: string;
  endDate?: string;
  category?: string;
}

@Controller('api')
export class ExcelExportController {
  constructor(private readonly excelExportService: ExcelExportService) {}

  @Get('reports/stock/export')
  async exportStockReport(
    @Query() query: ExcelExportQuery,
    @Res() res: Response,
  ) {
    const options = {
      warehouseId: query.warehouseId ? Number(query.warehouseId) : undefined,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      category: query.category,
    };

    // Generate the Excel file
    const filePath = await this.excelExportService.exportStockReportToExcel(options);

    // Send the file as download
    res.download(path.resolve(filePath), (err) => {
      if (err) {
        console.error('Error sending file:', err);
        res.status(500).json({ error: 'Failed to download file' });
      }
      // Optionally, delete the file after sending
      setTimeout(() => {
        try {
          // Note: In a production environment, you might want to implement a cleanup mechanism
          // that deletes files after some time or when no longer needed
        } catch (deleteErr) {
          console.error('Error deleting temp file:', deleteErr);
        }
      }, 5000); // Clean up after 5 seconds
    });
  }
}