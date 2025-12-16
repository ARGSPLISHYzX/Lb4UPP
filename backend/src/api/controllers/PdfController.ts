import { Controller, Get, Param, Res } from '@nestjs/common';
import { PdfGenerationService } from '../services/PdfGenerationService';
import { Response } from 'express';

@Controller('api/documents')
export class PdfController {
  constructor(private readonly pdfGenerationService: PdfGenerationService) {}

  @Get(':id/pdf')
  async generatePdf(@Param('id') id: string, @Res() res: Response) {
    // In a real implementation, you would fetch the document by ID
    // and its associated items and user information
    
    // Mock document data for demonstration
    const mockDocumentData = {
      id: parseInt(id),
      type: 'incoming', // or 'outgoing'
      supplier: 'ООО "Поставщик"',
      date: new Date(),
      items: [
        {
          productId: 1,
          productName: 'Товар 1',
          expectedQuantity: 10,
          actualQuantity: 10,
          unitPrice: 100,
        },
        {
          productId: 2,
          productName: 'Товар 2',
          expectedQuantity: 5,
          actualQuantity: 4,
          unitPrice: 200,
        },
      ],
      createdBy: {
        fullName: 'Иванов И.И.',
      }
    };

    const pdfBuffer = await this.pdfGenerationService.generatePdf(mockDocumentData);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=document-${id}.pdf`);
    res.send(pdfBuffer);
  }
}