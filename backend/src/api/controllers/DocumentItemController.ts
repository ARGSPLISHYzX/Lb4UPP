import { Controller, Get, Param } from '@nestjs/common';
import { DocumentItemService } from '../services/DocumentItemService';

@Controller('api/documents')
export class DocumentItemController {
  constructor(private readonly documentItemService: DocumentItemService) {}

  @Get('incoming/:id/items')
  async getIncomingDocumentItems(@Param('id') id: string) {
    return this.documentItemService.getIncomingDocumentItems(Number(id));
  }
}