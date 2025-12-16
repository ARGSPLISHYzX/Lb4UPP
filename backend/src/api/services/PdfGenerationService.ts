import { Injectable } from '@nestjs/common';
import { TemplateService } from './TemplateService';
import { Document } from '../models/Document';
import { User } from '../models/User';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs-extra';
import * as path from 'path';

export interface DocumentData {
  id: number;
  type: string;
  supplier?: string;
  date: Date;
  items: DocumentItemData[];
  createdBy: {
    fullName: string;
  };
}

export interface DocumentItemData {
  productId: number;
  productName: string;
  expectedQuantity: number;
  actualQuantity: number;
  unitPrice?: number;
}

@Injectable()
export class PdfGenerationService {
  constructor(private readonly templateService: TemplateService) {}

  async generatePdf(document: DocumentData): Promise<Buffer> {
    // Get the appropriate template based on document type
    const template = await this.templateService.getTemplateByType(document.type);
    
    // Create a new PDF document
    const doc = new PDFDocument();
    const buffers: Buffer[] = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {});

    // Add document title
    doc.fontSize(20).text(`Накладная ${document.type.toUpperCase()}`, { align: 'center' });
    doc.moveDown();

    // Add document details
    doc.fontSize(12);
    doc.text(`ID: ${document.id}`);
    doc.text(`Поставщик: ${document.supplier ?? 'N/A'}`);
    doc.text(`Дата: ${document.date.toLocaleDateString()}`);
    doc.text(`Создал: ${document.createdBy.fullName}`);
    doc.moveDown();

    // Add table of items
    this.addItemsTable(doc, document.items);

    doc.end();
    
    // Wait for the document to finish
    return new Promise<Buffer>((resolve) => {
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });
    });
  }

  private addItemsTable(doc: any, items: DocumentItemData[]) {
    // Define item table header
    const tableTop = doc.y;
    doc.fontSize(10);
    doc.text('ID', 50, tableTop, { continued: true });
    doc.text('Наименование', 120, tableTop, { continued: true });
    doc.text('Ожидаемое', 300, tableTop, { continued: true });
    doc.text('Фактическое', 380, tableTop, { continued: true });
    doc.text('Цена', 460, tableTop);
    
    // Draw header underline
    doc.moveTo(50, tableTop + 15)
       .lineTo(550, tableTop + 15)
       .stroke();

    // Add items to table
    let yOffset = tableTop + 25;
    items.forEach(item => {
      doc.text(item.productId.toString(), 50, yOffset);
      doc.text(item.productName, 120, yOffset);
      doc.text(item.expectedQuantity.toString(), 300, yOffset);
      doc.text(item.actualQuantity.toString(), 380, yOffset);
      doc.text(item.unitPrice ? item.unitPrice.toString() : 'N/A', 460, yOffset);
      
      yOffset += 20;
      
      // Add line under each row
      doc.moveTo(50, yOffset - 5)
         .lineTo(550, yOffset - 5)
         .stroke();
    });
    
    doc.y = yOffset;
  }
}