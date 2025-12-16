import { Injectable } from '@nestjs/common';
import { TemplateService } from './TemplateService';
import { PdfGenerationService } from './PdfGenerationService';
import { InventoryCheck } from '../models/InventoryCheck';
import { User } from '../models/User';
import { InventoryItem } from '../models/InventoryItem';
import * as path from 'path';

export interface InventoryActData {
  inventoryCheckId: number;
  inventoryCheckDate: Date;
  responsiblePerson: {
    fullName: string;
    userId: number;
  };
  warehouse: {
    name: string;
    address: string;
  };
  items: Array<{
    productId: number;
    productName: string;
    locationCode: string;
    systemQuantity: number;
    actualQuantity: number;
    discrepancyPercent: number;
    note?: string;
  }>;
  summary: {
    totalItems: number;
    itemsWithDiscrepancies: number;
    totalDiscrepanciesValue: number;
  };
}

@Injectable()
export class InventoryActGenerationService {
  constructor(
    private readonly templateService: TemplateService,
    private readonly pdfGenerationService: PdfGenerationService,
  ) {}

  async generateInventoryAct(inventoryActData: InventoryActData): Promise<string> {
    // Get the inventory act template
    const template = await this.templateService.getInventoryActTemplate();
    
    if (!template) {
      throw new Error('Inventory act template not found');
    }

    // Generate the PDF using the retrieved template
    const pdfPath = await this.pdfGenerationService.generateAndSaveInventoryAct(
      inventoryActData,
      template.content, // Use the template content
    );

    return pdfPath;
  }
}