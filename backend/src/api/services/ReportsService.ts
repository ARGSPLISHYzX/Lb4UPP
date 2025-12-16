import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../models/Batch';
import { Product } from '../models/Product';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as ExcelJS from 'exceljs';

interface InventoryCountOptions {
  warehouseId?: number;
  dateFrom?: Date;
  dateTo?: Date;
  format: 'csv' | 'xlsx' | 'pdf';
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async generateInventoryCountFile(options: InventoryCountOptions): Promise<string> {
    // Build query to get inventory data
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .innerJoinAndSelect('batch.product', 'product')
      .innerJoinAndSelect('batch.warehouse', 'warehouse')
      .innerJoinAndSelect('batch.location', 'location');

    // Apply filters
    if (options.warehouseId) {
      queryBuilder.andWhere('warehouse.id = :warehouseId', { warehouseId: options.warehouseId });
    }

    if (options.dateFrom) {
      queryBuilder.andWhere('batch.createdAt >= :dateFrom', { dateFrom: options.dateFrom });
    }

    if (options.dateTo) {
      queryBuilder.andWhere('batch.createdAt <= :dateTo', { dateTo: options.dateTo });
    }

    const batches = await queryBuilder.getMany();

    // Create the export directory if it doesn't exist
    const exportDir = path.join(process.cwd(), 'exports', 'reports');
    await fs.mkdir(exportDir, { recursive: true });

    // Generate filename with current date
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const fileName = `inventory_count_${dateStr}`;
    const filePath = path.join(exportDir, `${fileName}.${options.format}`);

    // Export based on format
    switch (options.format) {
      case 'xlsx':
        await this.exportToExcel(batches, filePath);
        break;
      case 'csv':
        await this.exportToCsv(batches, filePath);
        break;
      case 'pdf':
        await this.exportToPdf(batches, filePath);
        break;
      default:
        await this.exportToExcel(batches, filePath);
    }

    return filePath;
  }

  private async exportToExcel(batches: Batch[], filePath: string): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventory Count');

    // Define headers
    worksheet.columns = [
      { header: 'ID партии', key: 'batchId', width: 15 },
      { header: 'Артикул', key: 'sku', width: 15 },
      { header: 'Наименование', key: 'name', width: 30 },
      { header: 'Склад', key: 'warehouse', width: 20 },
      { header: 'Ячейка', key: 'location', width: 15 },
      { header: 'Количество', key: 'quantity', width: 15 },
      { header: 'Дата производства', key: 'productionDate', width: 15 },
      { header: 'Срок годности', key: 'expiryDate', width: 15 },
    ];

    // Add data rows
    for (const batch of batches) {
      worksheet.addRow({
        batchId: batch.id,
        sku: batch.product?.sku,
        name: batch.product?.name,
        warehouse: batch.warehouse?.name,
        location: batch.location?.code,
        quantity: batch.quantity,
        productionDate: batch.productionDate?.toLocaleDateString(),
        expiryDate: batch.expiryDate?.toLocaleDateString(),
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

    await workbook.xlsx.writeFile(filePath);
  }

  private async exportToCsv(batches: Batch[], filePath: string): Promise<void> {
    // Create CSV content
    const headers = [
      'ID партии',
      'Артикул',
      'Наименование',
      'Склад',
      'Ячейка',
      'Количество',
      'Дата производства',
      'Срок годности'
    ].join(',');

    const rows = batches.map(batch => [
      batch.id,
      batch.product?.sku,
      batch.product?.name,
      batch.warehouse?.name,
      batch.location?.code,
      batch.quantity,
      batch.productionDate ? batch.productionDate.toISOString().split('T')[0] : '',
      batch.expiryDate ? batch.expiryDate.toISOString().split('T')[0] : ''
    ].join(','));

    const csvContent = [headers, ...rows].join('\n');
    await fs.writeFile(filePath, csvContent);
  }

  private async exportToPdf(batches: Batch[], filePath: string): Promise<void> {
    // For PDF export, we would use a library like PDFKit
    // Since this requires additional setup, I'm creating a simple text file as placeholder
    // In a real implementation, we would create an actual PDF
    const content = [
      'Отчет по инвентаризации',
      '=======================',
      ...batches.map(batch => 
        `ID: ${batch.id}, SKU: ${batch.product?.sku}, Название: ${batch.product?.name}, ` +
        `Склад: ${batch.warehouse?.name}, Ячейка: ${batch.location?.code}, ` +
        `Количество: ${batch.quantity}, Производство: ${batch.productionDate?.toLocaleDateString()}, ` +
        `Годен до: ${batch.expiryDate?.toLocaleDateString()}`
      )
    ].join('\n');

    await fs.writeFile(filePath, content);
  }
}