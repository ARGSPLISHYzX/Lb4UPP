import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentItem } from '../models/DocumentItem';
import { Document } from '../models/Document';

export interface IncomingDocumentItem {
  id: number;
  productId: number;
  expectedQuantity: number;
  batchInfo?: string; // Additional batch information if needed
}

@Injectable()
export class DocumentItemService {
  constructor(
    @InjectRepository(DocumentItem)
    private documentItemRepository: Repository<DocumentItem>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
  ) {}

  async getIncomingDocumentItems(documentId: number): Promise<IncomingDocumentItem[]> {
    // First verify that the document exists and is of incoming type
    const document = await this.documentRepository.findOne({
      where: { id: documentId }
    });
    
    if (!document) {
      throw new Error(`Document with ID ${documentId} not found`);
    }
    
    // Check if it's an incoming document
    if (document.type !== 'incoming') {
      throw new Error(`Document with ID ${documentId} is not an incoming document`);
    }

    // Get the document items for this document
    const documentItems = await this.documentItemRepository
      .createQueryBuilder('documentItem')
      .where('documentItem.documentId = :documentId', { documentId })
      .getMany();

    // Transform to the required format
    return documentItems.map(item => ({
      id: item.id,
      productId: item.productId,
      expectedQuantity: item.quantityExpected,
      batchInfo: item.batchId ? `Batch ID: ${item.batchId}` : undefined,
    }));
  }
}