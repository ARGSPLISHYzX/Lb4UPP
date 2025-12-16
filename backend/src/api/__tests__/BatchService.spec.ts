import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BatchService } from '../services/BatchService';
import { Batch } from '../models/Batch';
import { Product } from '../models/Product';
import { Warehouse } from '../models/Warehouse';
import { Location } from '../models/Location';
import { SerialNumber } from '../models/SerialNumber';
import { CreateBatchDto } from '../dto/CreateBatchDto';

describe('BatchService', () => {
  let service: BatchService;
  let batchRepository: Repository<Batch>;
  let productRepository: Repository<Product>;
  let warehouseRepository: Repository<Warehouse>;
  let locationRepository: Repository<Location>;
  let serialNumberRepository: Repository<SerialNumber>;
  let dataSource: DataSource;

  const mockBatch = {
    id: 1,
    productId: 1,
    warehouseId: 1,
    locationId: 1,
    supplier: 'Test Supplier',
    productionDate: new Date('2023-01-01'),
    expiryDate: new Date('2024-01-01'),
    quantity: 100,
  };

  const mockProduct = {
    id: 1,
    sku: 'TEST001',
    name: 'Test Product',
    category: 'Test Category',
  };

  const mockWarehouse = {
    id: 1,
    name: 'Test Warehouse',
    address: 'Test Address',
  };

  const mockLocation = {
    id: 1,
    zoneId: 1,
    code: 'A01',
    type: 'storage',
  };

  const mockSerialNumber = {
    id: 1,
    batchId: 1,
    value: 'SN001',
  };

  const mockCreateBatchDto: CreateBatchDto = {
    productId: 1,
    warehouseId: 1,
    locationId: 1,
    supplier: 'Test Supplier',
    productionDate: new Date('2023-01-01'),
    expiryDate: new Date('2024-01-01'),
    quantity: 100,
  };

  const mockDataSource = {
    createQueryRunner: () => ({
      connect: jest.fn(),
      startTransaction: jest.fn(),
      manager: {
        save: jest.fn(),
      },
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BatchService,
        {
          provide: getRepositoryToken(Batch),
          useValue: {
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Product),
          useValue: {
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
          provide: getRepositoryToken(Location),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(SerialNumber),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<BatchService>(BatchService);
    batchRepository = module.get<Repository<Batch>>(getRepositoryToken(Batch));
    productRepository = module.get<Repository<Product>>(getRepositoryToken(Product));
    warehouseRepository = module.get<Repository<Warehouse>>(getRepositoryToken(Warehouse));
    locationRepository = module.get<Repository<Location>>(getRepositoryToken(Location));
    serialNumberRepository = module.get<Repository<SerialNumber>>(getRepositoryToken(SerialNumber));
    dataSource = module.get<DataSource>(DataSource);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should successfully create a batch', async () => {
      jest.spyOn(productRepository, 'findOne').mockResolvedValue(mockProduct as Product);
      jest.spyOn(warehouseRepository, 'findOne').mockResolvedValue(mockWarehouse as Warehouse);
      jest.spyOn(locationRepository, 'findOne').mockResolvedValue(mockLocation as Location);
      jest.spyOn(serialNumberRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(dataSource, 'createQueryRunner').mockReturnValue({
        connect: jest.fn(),
        startTransaction: jest.fn(),
        manager: {
          save: jest.fn().mockResolvedValueOnce(mockBatch).mockResolvedValue(mockSerialNumber),
        },
        commitTransaction: jest.fn(),
        rollbackTransaction: jest.fn(),
        release: jest.fn(),
      } as any);

      const result = await service.create(mockCreateBatchDto);
      expect(result).toEqual(mockBatch);
    });

    it('should throw error when product does not exist', async () => {
      jest.spyOn(productRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(mockCreateBatchDto)).rejects.toThrow(
        `Product with ID ${mockCreateBatchDto.productId} does not exist`
      );
    });

    it('should throw error when warehouse does not exist', async () => {
      jest.spyOn(productRepository, 'findOne').mockResolvedValue(mockProduct as Product);
      jest.spyOn(warehouseRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(mockCreateBatchDto)).rejects.toThrow(
        `Warehouse with ID ${mockCreateBatchDto.warehouseId} does not exist`
      );
    });

    it('should throw error when location does not exist', async () => {
      jest.spyOn(productRepository, 'findOne').mockResolvedValue(mockProduct as Product);
      jest.spyOn(warehouseRepository, 'findOne').mockResolvedValue(mockWarehouse as Warehouse);
      jest.spyOn(locationRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(mockCreateBatchDto)).rejects.toThrow(
        `Location with ID ${mockCreateBatchDto.locationId} does not exist`
      );
    });

    it('should throw error when serial number already exists', async () => {
      const createBatchDtoWithSerials = {
        ...mockCreateBatchDto,
        serialNumbers: ['SN001'],
      };

      jest.spyOn(productRepository, 'findOne').mockResolvedValue(mockProduct as Product);
      jest.spyOn(warehouseRepository, 'findOne').mockResolvedValue(mockWarehouse as Warehouse);
      jest.spyOn(locationRepository, 'findOne').mockResolvedValue(mockLocation as Location);
      jest.spyOn(serialNumberRepository, 'findOne').mockResolvedValue(mockSerialNumber as SerialNumber);

      await expect(service.create(createBatchDtoWithSerials)).rejects.toThrow(
        'Serial number SN001 already exists'
      );
    });
  });
});