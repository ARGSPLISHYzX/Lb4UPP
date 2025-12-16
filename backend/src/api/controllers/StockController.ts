import { Controller, Get, Query } from '@nestjs/common';
import { StockService } from '../services/StockService';
import { StockItem } from '../services/StockService';

@Controller('api')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get('stocks')
  async getStocks(
    @Query('warehouseId') warehouseId?: string,
    @Query('productId') productId?: string,
  ): Promise<StockItem[]> {
    const params = {
      warehouseId: warehouseId ? parseInt(warehouseId, 10) : undefined,
      productId: productId ? parseInt(productId, 10) : undefined,
    };

    return this.stockService.getStocks(params);
  }
}