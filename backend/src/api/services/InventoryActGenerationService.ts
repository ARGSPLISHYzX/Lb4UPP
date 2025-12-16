import { Injectable } from '@nestjs/common';
import { TemplateService } from './TemplateService';
import { PdfGenerationService } from './PdfGenerationService';
import { InventoryCheck } from '../models/InventoryCheck';
import { User } from '../models/User';
import { InventoryItem } from '../models/InventoryItem';
import * as path from 'path';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryCheckService } from './InventoryCheckService';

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
    private readonly inventoryCheckService: InventoryCheckService,
    @InjectRepository(InventoryItem)
    private readonly inventoryItemRepository: Repository<InventoryItem>,
  ) {}

  async generateInventoryAct(
    inventoryCheckId: number, 
    userId: number,
    userFullName: string
  ): Promise<string> {
    // Get the inventory check details
    const inventoryCheck = await this.inventoryCheckService.findById(inventoryCheckId);
    
    if (!inventoryCheck) {
      throw new Error(`Inventory check with ID ${inventoryCheckId} not found`);
    }

    // Get the inventory act template
    const template = await this.templateService.getInventoryActTemplate();
    
    if (!template) {
      throw new Error('Inventory act template not found');
    }

    // Generate inventory act data with user info from JWT
    const inventoryActData: InventoryActData = {
      inventoryCheckId: inventoryCheckId,
      inventoryCheckDate: inventoryCheck.createdAt,
      responsiblePerson: {
        fullName: userFullName,
        userId: userId,
      },
      warehouse: {
        name: inventoryCheck.warehouse?.name || `Warehouse ${inventoryCheck.warehouseId}`,
        address: inventoryCheck.warehouse?.address || 'Unknown Address',
      },
      items: [], // Will be populated below
      summary: {
        totalItems: 0,
        itemsWithDiscrepancies: 0,
        totalDiscrepanciesValue: 0,
      },
    };

    // Get items for this inventory check
    const inventoryItems = await this.getInventoryCheckItems(inventoryCheckId);
    inventoryActData.items = inventoryItems.map(item => ({
      productId: item.productId,
      productName: `Item ${item.productId}`, // In real implementation, fetch from DB
      locationCode: `Location ${item.locationId}`, // In real implementation, fetch from DB
      systemQuantity: item.quantitySystem || 0,
      actualQuantity: item.quantityActual || 0,
      discrepancyPercent: (item.quantitySystem && item.quantitySystem > 0)
        ? Math.abs(((item.quantityActual || 0) - item.quantitySystem) / item.quantitySystem) * 100
        : (item.quantityActual && item.quantityActual > 0) ? 100 : 0,
    }));

    // Calculate summary
    inventoryActData.summary = {
      totalItems: inventoryActData.items.length,
      itemsWithDiscrepancies: inventoryActData.items.filter(item => item.discrepancyPercent > 5).length,
      totalDiscrepanciesValue: inventoryActData.items.reduce((sum, item) => sum + item.discrepancyPercent, 0),
    };

    // Generate the PDF using the retrieved template
    const pdfPath = await this.pdfGenerationService.generateAndSaveInventoryAct(
      inventoryActData,
      template.content, // Use the template content
    );

    return pdfPath;
  }

  private async getInventoryCheckItems(inventoryCheckId: number) {
    // Fetch inventory items for this check from database
    return await this.inventoryItemRepository.find({
      where: { inventoryId: inventoryCheckId }
    });
  }
}