import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryCheck } from '../models/InventoryCheck';
import { Warehouse } from '../models/Warehouse';
import { InventoryItem } from '../models/InventoryItem';
import { Location } from '../models/Location';
import { Batch } from '../models/Batch';
import { Ride } from '../models/Ride';

@Injectable()
export class InventoryCheckService {
  constructor(
    @InjectRepository(InventoryCheck)
    private inventoryCheckRepository: Repository<InventoryCheck>,
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
    @InjectRepository(InventoryItem)
    private inventoryItemRepository: Repository<InventoryItem>,
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Ride)
    private rideRepository: Repository<Ride>,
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

  async getItemsForLocation(inventoryCheckId: number, locationCode: string) {
    // Find the location by code
    const location = await this.locationRepository.findOne({
      where: { code: locationCode }
    });
    
    if (!location) {
      throw new BadRequestException(`Location with code ${locationCode} does not exist`);
    }

    // Get inventory items for this location in the specified inventory check
    // We need to get system counts for items in this location
    const batchesInLocation = await this.batchRepository
      .createQueryBuilder('batch')
      .where('batch.locationId = :locationId', { locationId: location.id })
      .getMany();

    // Create inventory items if they don't exist yet, or return existing ones
    const items = [];
    for (const batch of batchesInLocation) {
      // Try to find existing inventory item for this check and batch
      let inventoryItem = await this.inventoryItemRepository.findOne({
        where: {
          inventoryId: inventoryCheckId,
          locationId: location.id,
          productId: batch.productId,
        }
      });

      if (!inventoryItem) {
        // Create a new inventory item
        inventoryItem = new InventoryItem();
        inventoryItem.inventoryId = inventoryCheckId;
        inventoryItem.locationId = location.id;
        inventoryItem.productId = batch.productId;
        inventoryItem.quantitySystem = batch.quantity; // System quantity is from the batch
        inventoryItem.quantityActual = batch.quantity; // Initially set actual to system quantity
        
        inventoryItem = await this.inventoryItemRepository.save(inventoryItem);
      }

      items.push({
        id: inventoryItem.id,
        productId: inventoryItem.productId,
        productName: batch.product?.name || `Product ${inventoryItem.productId}`, // Assuming product relation exists
        locationId: inventoryItem.locationId,
        locationCode: location.code,
        systemQuantity: inventoryItem.quantitySystem,
        actualQuantity: inventoryItem.quantityActual,
      });
    }

    return items;
  }

  async addInventoryItemWithRide(
    inventoryCheckId: number,
    productId: number,
    locationId: number,
    systemQuantity: number,
    actualQuantity: number,
    rideId?: number
  ) {
    const inventoryItem = new InventoryItem();
    inventoryItem.inventoryId = inventoryCheckId;
    inventoryItem.productId = productId;
    inventoryItem.locationId = locationId;
    inventoryItem.quantitySystem = systemQuantity;
    inventoryItem.quantityActual = actualQuantity;
    
    if (rideId) {
      // Verify that the ride exists
      const ride = await this.rideRepository.findOne({ where: { id: rideId } });
      if (ride) {
        inventoryItem.rideId = rideId;
      }
    }

    return await this.inventoryItemRepository.save(inventoryItem);
  }
}