import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryCheck } from '../models/InventoryCheck';
import { Warehouse } from '../models/Warehouse';

@Injectable()
export class InventoryCheckService {
  constructor(
    @InjectRepository(InventoryCheck)
    private inventoryCheckRepository: Repository<InventoryCheck>,
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
  ) {}

  async create(warehouseId: number, startedById: number): Promise<InventoryCheck> {
    // Verify that the warehouse exists
    const warehouse = await this.warehouseRepository.findOne({
      where: { id: warehouseId }
    });
    
    if (!warehouse) {
      throw new BadRequestException(`Warehouse with ID ${warehouseId} does not exist`);
    }

    // Create a new inventory check
    const inventoryCheck = new InventoryCheck();
    inventoryCheck.warehouseId = warehouseId;
    inventoryCheck.startedBy = startedById;
    inventoryCheck.status = 'in_progress';
    inventoryCheck.createdAt = new Date();

    return await this.inventoryCheckRepository.save(inventoryCheck);
  }

  async findById(id: number) {
    return await this.inventoryCheckRepository.findOne({
      where: { id }
    });
  }
}