import { Controller, Post, Body, HttpCode, HttpStatus, Req } from '@nestjs/common';
import { InventoryCheckService } from '../services/InventoryCheckService';
import { CreateInventoryCheckDto } from '../dto/CreateInventoryCheckDto';
import { InventoryCheck } from '../models/InventoryCheck';
import { Request } from 'express';

@Controller('api')
export class InventoryCheckController {
  constructor(private readonly inventoryCheckService: InventoryCheckService) {}

  @Post('inventory-checks')
  @HttpCode(HttpStatus.CREATED)
  async createInventoryCheck(
    @Body() createInventoryCheckDto: CreateInventoryCheckDto,
    @Req() req: Request
  ): Promise<{ id: number }> {
    // Get user ID from JWT token that would be attached to the request by auth middleware
    const userId = (req as any).user?.id; // This assumes JWT middleware attaches user info to req.user
    
    const inventoryCheck = await this.inventoryCheckService.create(
      createInventoryCheckDto.warehouseId,
      userId
    );
    
    return { id: inventoryCheck.id };
  }
}