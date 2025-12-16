import { Injectable } from '@nestjs/common';
import { StockReportService, StockReportOptions } from './StockReportService';
import * as ExcelJS from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ExcelExportService {
  constructor(private readonly stockReportService: StockReportService) {}

  async exportStockReportToExcel(options: StockReportOptions): Promise<string> {
    const reportData = await this.stockReportService.getStockReport(options);

    // Create a new workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Складской отчет');

    // Define headers
    worksheet.columns = [
      { header: 'Артикул', key: 'sku', width: 15 },
      { header: 'Наименование', key: 'name', width: 30 },
      { header: 'Категория', key: 'category', width: 20 },
      { header: 'Остаток', key: 'totalQuantity', width: 10 },
      { header: 'Склад', key: 'warehouseId', width: 10 },
    ];

    // Add data rows
    for (const item of reportData) {
      // Since the report data doesn't include category directly, we'd need to enrich it
      // For now, I'll use a placeholder - in a real implementation, we'd fetch the category
      worksheet.addRow({
        sku: item.sku,
        name: item.name,
        category: 'N/A', // In a real implementation, we'd fetch this or pass it in the data
        totalQuantity: item.totalQuantity,
        warehouseId: item.warehouseId,
      });
    }

    // Style the header row
    worksheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });

    // Format the file path
    const fileName = `stock_report_${new Date().toISOString().slice(0, 10)}.xlsx`;
    const filePath = path.join(process.cwd(), 'exports', fileName);

    // Ensure export directory exists
    const exportDir = path.dirname(filePath);
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }

    // Write to file
    await workbook.xlsx.writeFile(filePath);

    return filePath;
  }
}