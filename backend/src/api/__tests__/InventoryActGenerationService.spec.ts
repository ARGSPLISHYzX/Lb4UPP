import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryActGenerationService } from '../services/InventoryActGenerationService';
import { TemplateService } from '../services/TemplateService';
import { PdfGenerationService } from '../services/PdfGenerationService';
import { InventoryCheckService } from '../services/InventoryCheckService';
import { InventoryItem } from '../models/InventoryItem';
import { TemplateDocument } from '../models/TemplateDocument';

describe('InventoryActGenerationService', () => {
  let service: InventoryActGenerationService;
  let templateService: TemplateService;
  let pdfGenerationService: PdfGenerationService;
  let inventoryItemRepository: Repository<InventoryItem>;

  const mockTemplateService = {
    getInventoryActTemplate: jest.fn(),
  };

  const mockPdfGenerationService = {
    generateAndSaveInventoryAct: jest.fn(),
  };

  const mockInventoryCheckService = {
    findById: jest.fn(),
  };

  const mockInventoryItemRepository = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryActGenerationService,
        {
          provide: TemplateService,
          useValue: mockTemplateService,
        },
        {
          provide: PdfGenerationService,
          useValue: mockPdfGenerationService,
        },
        {
          provide: InventoryCheckService,
          useValue: mockInventoryCheckService,
        },
        {
          provide: getRepositoryToken(InventoryItem),
          useValue: mockInventoryItemRepository,
        },
      ],
    }).compile();

    service = module.get<InventoryActGenerationService>(InventoryActGenerationService);
    templateService = module.get<TemplateService>(TemplateService);
    pdfGenerationService = module.get<PdfGenerationService>(PdfGenerationService);
    inventoryItemRepository = module.get<Repository<InventoryItem>>(getRepositoryToken(InventoryItem));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateInventoryAct', () => {
    const mockUserId = 1;
    const mockUserName = 'John Doe';
    const mockInventoryCheckId = 123;
    const mockInventoryCheck = {
      id: mockInventoryCheckId,
      warehouseId: 1,
      warehouse: {
        name: 'Main Warehouse',
        address: '123 Main St',
      },
      startedBy: mockUserId,
      createdAt: new Date('2023-01-01'),
    };

    const mockTemplate = {
      id: 1,
      name: 'Inventory Act Template',
      templateType: 'inventory_act',
      content: '<html><body>{{INVENTORY_DATA}}</body></html>',
    };

    const mockInventoryItems = [
      {
        id: 1,
        productId: 1,
        locationId: 1,
        quantitySystem: 10,
        quantityActual: 9,
      }
    ];

    it('should generate an inventory act successfully when template is found', async () => {
      jest.spyOn(mockInventoryCheckService, 'findById').mockResolvedValue(mockInventoryCheck);
      jest.spyOn(mockTemplateService, 'getInventoryActTemplate').mockResolvedValue(mockTemplate);
      jest.spyOn(mockInventoryItemRepository, 'find').mockResolvedValue(mockInventoryItems);
      jest.spyOn(mockPdfGenerationService, 'generateAndSaveInventoryAct').mockResolvedValue('inventory/2023/01/INV-2023-00123.pdf');

      const result = await service.generateInventoryAct(mockInventoryCheckId, mockUserId, mockUserName);

      expect(result).toBe('inventory/2023/01/INV-2023-00123.pdf');
      expect(mockInventoryCheckService.findById).toHaveBeenCalledWith(mockInventoryCheckId);
      expect(mockTemplateService.getInventoryActTemplate).toHaveBeenCalled();
      expect(mockInventoryItemRepository.find).toHaveBeenCalledWith({
        where: { inventoryId: mockInventoryCheckId }
      });
      expect(mockPdfGenerationService.generateAndSaveInventoryAct).toHaveBeenCalled();
    });

    it('should throw an error when inventory check is not found', async () => {
      jest.spyOn(mockInventoryCheckService, 'findById').mockResolvedValue(null);

      await expect(
        service.generateInventoryAct(mockInventoryCheckId, mockUserId, mockUserName)
      ).rejects.toThrow(`Inventory check with ID ${mockInventoryCheckId} not found`);
    });

    it('should throw an error when inventory act template is not found', async () => {
      jest.spyOn(mockInventoryCheckService, 'findById').mockResolvedValue(mockInventoryCheck);
      jest.spyOn(mockTemplateService, 'getInventoryActTemplate').mockResolvedValue(null);

      await expect(
        service.generateInventoryAct(mockInventoryCheckId, mockUserId, mockUserName)
      ).rejects.toThrow('Inventory act template not found');
    });

    it('should properly calculate discrepancy percentages', async () => {
      jest.spyOn(mockInventoryCheckService, 'findById').mockResolvedValue(mockInventoryCheck);
      jest.spyOn(mockTemplateService, 'getInventoryActTemplate').mockResolvedValue(mockTemplate);
      // Mock items with different discrepancy scenarios
      const mockItemsWithDiscrepancies = [
        { id: 1, productId: 1, locationId: 1, quantitySystem: 10, quantityActual: 8 }, // 20% discrepancy
        { id: 2, productId: 2, locationId: 1, quantitySystem: 0, quantityActual: 5 }, // 100% discrepancy (system 0)
        { id: 3, productId: 3, locationId: 1, quantitySystem: 5, quantityActual: 5 }, // 0% discrepancy (exact match)
      ];
      jest.spyOn(mockInventoryItemRepository, 'find').mockResolvedValue(mockItemsWithDiscrepancies);
      jest.spyOn(mockPdfGenerationService, 'generateAndSaveInventoryAct').mockResolvedValue('inventory/2023/01/INV-2023-00123.pdf');

      const result = await service.generateInventoryAct(mockInventoryCheckId, mockUserId, mockUserName);

      expect(result).toBe('inventory/2023/01/INV-2023-00123.pdf');
      expect(mockPdfGenerationService.generateAndSaveInventoryAct).toHaveBeenCalledWith(
        expect.objectContaining({
          items: expect.arrayContaining([
            expect.objectContaining({ discrepancyPercent: expect.any(Number) }), // Expect calculated discrepancy
            expect.objectContaining({ discrepancyPercent: 100.0 }), // 100% when system is 0 but actual > 0
            expect.objectContaining({ discrepancyPercent: 0.0 }),   // 0% for exact match
          ]),
          summary: expect.objectContaining({
            itemsWithDiscrepancies: expect.any(Number), // Should count items with >5% discrepancies
          })
        }),
        expect.any(String) // template content
      );
    });
  });
});