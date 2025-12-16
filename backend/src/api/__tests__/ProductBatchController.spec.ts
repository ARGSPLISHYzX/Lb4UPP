import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductBatchController } from '../controllers/ProductBatchController';
import { ProductService } from '../services/ProductService';
import { BatchService } from '../services/BatchService';
import { Product } from '../models/Product';
import { Batch } from '../models/Batch';

describe('ProductBatchController', () => {
  let controller: ProductBatchController;
  let productService: ProductService;
  let batchService: BatchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductBatchController],
      providers: [
        ProductService,
        BatchService,
        {
          provide: getRepositoryToken(Product),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Batch),
          useClass: Repository,
        },
      ],
    }).compile();

    controller = module.get<ProductBatchController>(ProductBatchController);
    productService = module.get<ProductService>(ProductService);
    batchService = module.get<BatchService>(BatchService);
  });

  describe('getAllProducts', () => {
    it('should return an array of products', async () => {
      const result: Product[] = [
        { id: 1, sku: 'SKU001', name: 'Test Product', category: 'Test Category' } as Product,
      ];
      
      jest.spyOn(productService, 'findAll').mockResolvedValue(result);

      expect(await controller.getAllProducts()).toBe(result);
    });
  });

  describe('createBatch', () => {
    it('should create a new batch', async () => {
      const createBatchDto = {
        productId: 1,
        warehouseId: 1,
        locationId: 1,
        supplier: 'Test Supplier',
        productionDate: new Date('2023-01-01'),
        expiryDate: new Date('2024-01-01'),
        quantity: 100,
      };
      
      const expectedResult: Batch = {
        id: 1,
        ...createBatchDto,
      } as Batch;
      
      jest.spyOn(batchService, 'create').mockResolvedValue(expectedResult);

      expect(await controller.createBatch(createBatchDto)).toBe(expectedResult);
    });

    it('should handle validation errors', async () => {
      const invalidBatchDto = {
        productId: -1, // Invalid: should be positive
        warehouseId: 1,
        locationId: 1,
        supplier: 'Test Supplier',
        productionDate: 'invalid-date', // Invalid: should be proper date
        expiryDate: 'invalid-date', // Invalid: should be proper date
        quantity: -10, // Invalid: should be non-negative
      };

      // Test that the validation pipe properly rejects invalid data
      await expect(
        controller.createBatch(invalidBatchDto)
      ).rejects.toThrow();
    });
  });
});