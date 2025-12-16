import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { MovementService } from '../services/MovementService';
import { Batch } from '../models/Batch';
import { Location } from '../models/Location';
import { LocationHistory } from '../models/LocationHistory';
import { CreateMovementDto } from '../dto/CreateMovementDto';

describe('MovementService', () => {
  let service: MovementService;
  let batchRepository: Repository<Batch>;
  let locationRepository: Repository<Location>;
  let locationHistoryRepository: Repository<LocationHistory>;
  let dataSource: DataSource;

  const mockBatch = {
    id: 1,
    productId: 1,
    locationId: 1,
    supplier: 'Test Supplier',
    productionDate: new Date('2023-01-01'),
    expiryDate: new Date('2024-01-01'),
    quantity: 100,
  };

  const mockFromLocation = {
    id: 1,
    zoneId: 1,
    code: 'A01',
    type: 'storage',
  };

  const mockToLocation = {
    id: 2,
    zoneId: 1,
    code: 'A02',
    type: 'storage',
  };

  const mockLocationHistory = {
    id: 1,
    batchId: 1,
    fromLocationId: 1,
    toLocationId: 2,
    movedAt: new Date(),
  };

  const mockCreateMovementDto: CreateMovementDto = {
    batchId: 1,
    fromLocationId: 1,
    toLocationId: 2,
  };

  const mockDataSource = {
    createQueryRunner: () => ({
      connect: jest.fn(),
      startTransaction: jest.fn(),
      manager: {
        findOne: jest.fn(),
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
        MovementService,
        {
          provide: getRepositoryToken(Batch),
          useValue: {},
        },
        {
          provide: getRepositoryToken(Location),
          useValue: {},
        },
        {
          provide: getRepositoryToken(LocationHistory),
          useValue: {},
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<MovementService>(MovementService);
    batchRepository = module.get<Repository<Batch>>(getRepositoryToken(Batch));
    locationRepository = module.get<Repository<Location>>(getRepositoryToken(Location));
    locationHistoryRepository = module.get<Repository<LocationHistory>>(getRepositoryToken(LocationHistory));
    dataSource = module.get<DataSource>(DataSource);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createMovement', () => {
    it('should successfully create a movement', async () => {
      const queryRunner = (dataSource.createQueryRunner as jest.Mock).mockReturnValue({
        connect: jest.fn(),
        startTransaction: jest.fn(),
        manager: {
          findOne: jest.fn()
            .mockResolvedValueOnce(mockBatch) // Find batch
            .mockResolvedValueOnce(mockFromLocation) // Find from location
            .mockResolvedValueOnce(mockToLocation), // Find to location
          save: jest.fn()
            .mockResolvedValueOnce({...mockBatch, locationId: 2}) // Save updated batch
            .mockResolvedValueOnce(mockLocationHistory), // Save location history
        },
        commitTransaction: jest.fn(),
        rollbackTransaction: jest.fn(),
        release: jest.fn(),
      });

      const result = await service.createMovement(mockCreateMovementDto);
      
      expect(result).toEqual({
        message: 'Movement created successfully',
        batchId: mockBatch.id,
        fromLocationId: mockCreateMovementDto.fromLocationId,
        toLocationId: mockCreateMovementDto.toLocationId,
        movedAt: expect.any(Date),
      });
    });

    it('should throw error when batch does not exist', async () => {
      const queryRunner = (dataSource.createQueryRunner as jest.Mock).mockReturnValue({
        connect: jest.fn(),
        startTransaction: jest.fn(),
        manager: {
          findOne: jest.fn().mockResolvedValueOnce(null), // Batch not found
        },
        rollbackTransaction: jest.fn(),
        release: jest.fn(),
      });

      await expect(service.createMovement(mockCreateMovementDto)).rejects.toThrow(
        `Batch with ID ${mockCreateMovementDto.batchId} does not exist`
      );
    });

    it('should throw error when from location does not exist', async () => {
      const queryRunner = (dataSource.createQueryRunner as jest.Mock).mockReturnValue({
        connect: jest.fn(),
        startTransaction: jest.fn(),
        manager: {
          findOne: jest.fn()
            .mockResolvedValueOnce(mockBatch) // Batch exists
            .mockResolvedValueOnce(null), // From location doesn't exist
        },
        rollbackTransaction: jest.fn(),
        release: jest.fn(),
      });

      await expect(service.createMovement(mockCreateMovementDto)).rejects.toThrow(
        `From location with ID ${mockCreateMovementDto.fromLocationId} does not exist`
      );
    });

    it('should throw error when to location does not exist', async () => {
      const queryRunner = (dataSource.createQueryRunner as jest.Mock).mockReturnValue({
        connect: jest.fn(),
        startTransaction: jest.fn(),
        manager: {
          findOne: jest.fn()
            .mockResolvedValueOnce(mockBatch) // Batch exists
            .mockResolvedValueOnce(mockFromLocation) // From location exists
            .mockResolvedValueOnce(null), // To location doesn't exist
        },
        rollbackTransaction: jest.fn(),
        release: jest.fn(),
      });

      await expect(service.createMovement(mockCreateMovementDto)).rejects.toThrow(
        `To location with ID ${mockCreateMovementDto.toLocationId} does not exist`
      );
    });
  });
});