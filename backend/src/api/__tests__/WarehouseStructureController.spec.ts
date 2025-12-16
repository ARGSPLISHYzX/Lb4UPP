import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WarehouseStructureController } from '../controllers/WarehouseStructureController';
import { WarehouseService } from '../services/WarehouseService';
import { LocationService } from '../services/LocationService';
import { Warehouse } from '../models/Warehouse';
import { Location } from '../models/Location';

describe('WarehouseStructureController', () => {
  let controller: WarehouseStructureController;
  let warehouseService: WarehouseService;
  let locationService: LocationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WarehouseStructureController],
      providers: [
        WarehouseService,
        LocationService,
        {
          provide: getRepositoryToken(Warehouse),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Location),
          useClass: Repository,
        },
      ],
    }).compile();

    controller = module.get<WarehouseStructureController>(WarehouseStructureController);
    warehouseService = module.get<WarehouseService>(WarehouseService);
    locationService = module.get<LocationService>(LocationService);
  });

  describe('getAllWarehouses', () => {
    it('should return an array of warehouses', async () => {
      const result: Warehouse[] = [
        { id: 1, name: 'Test Warehouse', address: 'Test Address' } as Warehouse,
      ];
      
      jest.spyOn(warehouseService, 'findAll').mockResolvedValue(result);

      expect(await controller.getAllWarehouses()).toBe(result);
    });
  });

  describe('getAllLocations', () => {
    it('should return an array of locations', async () => {
      const result: Location[] = [
        { id: 1, zoneId: 1, code: 'A01', type: 'storage' } as Location,
      ];
      
      jest.spyOn(locationService, 'findAll').mockResolvedValue(result);

      expect(await controller.getAllLocations()).toBe(result);
    });
  });
});