import { Injectable } from '@nestjs/common';
import { DocumentItemService } from './DocumentItemService';

export interface DiscrepancyCheckResult {
  documentItemId: number;
  productId: number;
  expectedQuantity: number;
  actualQuantity: number;
  difference: number;
  hasDiscrepancy: boolean;
}

@Injectable()
export class DiscrepancyService {
  constructor(private readonly documentItemService: DocumentItemService) {}

  async checkDiscrepancies(
    documentId: number, 
    actualQuantities: { documentItemId: number; actualQuantity: number }[]
  ): Promise<DiscrepancyCheckResult[]> {
    // Get the expected quantities from the document
    const expectedItems = await this.documentItemService.getIncomingDocumentItems(documentId);
    
    // Calculate discrepancies
    const results: DiscrepancyCheckResult[] = [];
    
    for (const actual of actualQuantities) {
      const expectedItem = expectedItems.find(item => item.id === actual.documentItemId);
      
      if (expectedItem) {
        const difference = actual.actualQuantity - expectedItem.expectedQuantity;
        results.push({
          documentItemId: actual.documentItemId,
          productId: expectedItem.productId,
          expectedQuantity: expectedItem.expectedQuantity,
          actualQuantity: actual.actualQuantity,
          difference: difference,
          hasDiscrepancy: difference !== 0,
        });
      }
    }
    
    return results;
  }
}