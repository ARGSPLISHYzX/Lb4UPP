import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryCheckController } from '../controllers/InventoryCheckController';
import { InventoryCheckService } from '../services/InventoryCheckService';
import { InventoryCheck } from '../models/InventoryCheck';
import { Warehouse } from '../models/Warehouse';

describe('InventoryCheckController', () => {
  let controller: InventoryCheckController;
  let service: InventoryCheckService;

  const mockInventoryCheckService = {
    create: jest.fn(),
    findById: jest.fn(),
    getItemsForLocation: jest.fn(),
  };

  const mockInventoryCheck = {
    id: 1,
    warehouseId: 1,
    startedBy: 1,
    status: 'in_progress',
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InventoryCheckController],
      providers: [
        {
          provide: InventoryCheckService,
          useValue: mockInventoryCheckService,
        },
      ],
    }).compile();

    controller = module.get<InventoryCheckController>(InventoryCheckController);
    service = module.get<InventoryCheckService>(InventoryCheckService);
  });

  describe('createInventoryCheck', () => {
    it('should successfully create an inventory check', async () => {
      const createDto = { warehouseId: 1 };
      const req = { user: { id: 1 } } as any;

      jest.spyOn(service, 'create').mockResolvedValue(mockInventoryCheck as InventoryCheck);

      const result = await controller.createInventoryCheck(createDto, req);

      expect(result).toEqual({ id: 1 });
      expect(service.create).toHaveBeenCalledWith(1, 1); // warehouseId, userId
    });

    it('should throw an error when warehouse does not exist', async () => {
      const createDto = { warehouseId: 999 }; // Non-existent warehouse
      const req = { user: { id: 1 } } as any;

      jest.spyOn(service, 'create').mockRejectedValue(new Error('Warehouse not found'));

      await expect(controller.createInventoryCheck(createDto, req)).rejects.toThrow('Warehouse not found');
    });
  });

  describe('getInventoryItems', () => {
    it('should return inventory items for a location', async () => {
      const mockItems = [
        {
          id: 1,
          productId: 1,
          productName: 'Test Product',
          locationId: 1,
          locationCode: 'A01',
          systemQuantity: 10,
          actualQuantity: 10,
        }
      ];

      jest.spyOn(service, 'getItemsForLocation').mockResolvedValue(mockItems);

      const result = await controller.getInventoryItems('1', 'A01');

      expect(result).toEqual(mockItems);
      expect(service.getItemsForLocation).toHaveBeenCalledWith(1, 'A01');
    });

    it('should throw an error when location does not exist', async () => {
      jest.spyOn(service, 'getItemsForLocation').mockRejectedValue(new Error('Location not found'));

      await expect(controller.getInventoryItems('1', 'INVALID')).rejects.toThrow('Location not found');
    });
  });
});

describe('InventoryCheckService', () => {
  let service: InventoryCheckService;
  let inventoryCheckRepository: Repository<InventoryCheck>;
  let warehouseRepository: Repository<Warehouse>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryCheckService,
        {
          provide: getRepositoryToken(InventoryCheck),
          useValue: {
            save: jest.fn(),
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Warehouse),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(InventoryItem),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Location),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Batch),
          useValue: {
            createQueryBuilder: jest.fn(() => ({
              where: jest.fn().mockReturnThis(),
              getMany: jest.fn(),
            })),
          },
        },
        {
          provide: getRepositoryToken(Ride),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<InventoryCheckService>(InventoryCheckService);
    inventoryCheckRepository = module.get<Repository<InventoryCheck>>(getRepositoryToken(InventoryCheck));
    warehouseRepository = module.get<Repository<Warehouse>>(getRepositoryToken(Warehouse));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an inventory check successfully', async () => {
      const mockWarehouse = { id: 1, name: 'Test Warehouse', address: 'Test Address' };
      const mockNewInventoryCheck = {
        id: 1,
        warehouseId: 1,
        startedBy: 1,
        status: 'in_progress',
        createdAt: new Date(),
      };

      jest.spyOn(warehouseRepository, 'findOne').mockResolvedValue(mockWarehouse as Warehouse);
      jest.spyOn(inventoryCheckRepository, 'save').mockResolvedValue(mockNewInventoryCheck as InventoryCheck);

      const result = await service.create(1, 1);

      expect(result).toEqual(mockNewInventoryCheck);
      expect(warehouseRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(inventoryCheckRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          warehouseId: 1,
          startedBy: 1,
          status: 'in_progress',
        })
      );
    });

    it('should throw an error when warehouse does not exist', async () => {
      jest.spyOn(warehouseRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(999, 1)).rejects.toThrow('Warehouse with ID 999 does not exist');
    });
  });
});