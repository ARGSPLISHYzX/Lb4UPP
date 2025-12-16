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

    try {
      const pdfPath = await this.pdfGenerationService.generateAndSavePdf(mockDocumentData);
      
      // Send success response with the path
      res.json({
        success: true,
        message: 'PDF generated and saved successfully',
        path: pdfPath
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      res.status(500).json({
        success: false,
        message: 'Error generating PDF',
        error: error.message
      });
    }
  }
}