import { Controller, Get } from '@nestjs/common';
import { WarehouseService } from '../services/WarehouseService';
import { LocationService } from '../services/LocationService';
import { Warehouse } from '../models/Warehouse';
import { Location } from '../models/Location';

@Controller('api')
export class WarehouseStructureController {
  constructor(
    private readonly warehouseService: WarehouseService,
    private readonly locationService: LocationService,
  ) {}

  @Get('warehouses')
  async getAllWarehouses(): Promise<Warehouse[]> {
    return this.warehouseService.findAll();
  }

  @Get('locations')
  async getAllLocations(): Promise<Location[]> {
    return this.locationService.findAll();
  }
}