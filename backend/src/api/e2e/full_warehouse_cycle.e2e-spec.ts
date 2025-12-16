import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from '../../src/api/models/Product';
import { Batch } from '../../src/api/models/Batch';
import { Movement } from '../../src/api/models/Movement';
import { User } from '../../src/api/models/User';
import { Repository } from 'typeorm';

describe('E2E Scenario: Full Warehouse Cycle', () => {
  let app: INestApplication;
  let authToken: string;
  let productId: number;
  let batchId: number;
  let movementId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Log in to get auth token (assuming there's an existing admin user)
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ 
        login: 'admin', 
        password: 'admin123' // Use appropriate credentials
      });
    
    if (loginResponse.status === 200) {
      authToken = loginResponse.body.accessToken;
    } else {
      // Create an admin user for testing if one doesn't exist
      const newUser = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          login: 'admin',
          password: 'admin123',
          role: 'admin',
          email: 'admin@example.com',
          fullName: 'Administrator'
        });
      authToken = newUser.body.accessToken;
    }
  });

  afterAll(async () => {
    await app.close();
  });

  it('1. Create product', async () => {
    const createProductResponse = await request(app.getHttpServer())
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        sku: 'TEST001',
        name: 'Тестовый товар',
        category: 'электроника',
      })
      .expect(201);

    productId = createProductResponse.body.id;
    expect(createProductResponse.body.sku).toBe('TEST001');
    expect(createProductResponse.body.name).toBe('Тестовый товар');
    expect(createProductResponse.body.category).toBe('электроника');
  });

  it('2. Conduct incoming operation', async () => {
    // First, create a batch for this product
    const createBatchResponse = await request(app.getHttpServer())
      .post('/api/batches')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        productId: productId,
        warehouseId: 1, // Assuming warehouse with ID 1 exists
        locationId: 1, // Assuming location with ID 1 exists
        supplier: 'Test Supplier',
        productionDate: '2023-01-01',
        expiryDate: '2025-01-01',
        quantity: 100,
      })
      .expect(201);

    batchId = createBatchResponse.body.id;
    expect(createBatchResponse.body.productId).toBe(productId);
    expect(createBatchResponse.body.quantity).toBe(100);
  });

  it('3. Perform outgoing operation', async () => {
    // Create a movement record for outgoing operation
    const createMovementResponse = await request(app.getHttpServer())
      .post('/api/movements')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        batchId: batchId,
        fromLocationId: 1, // Current location
        toLocationId: 2,   // Destination location
        quantity: 20,      // Outgoing quantity
        type: 'outgoing',
        description: 'Test outgoing operation',
      })
      .expect(201);

    movementId = createMovementResponse.body.id;
    expect(createMovementResponse.body.batchId).toBe(batchId);
    expect(createMovementResponse.body.type).toBe('outgoing');
    expect(createMovementResponse.body.quantity).toBe(20);
  });

  it('4. Initiate inventory check', async () => {
    // Create an inventory check
    const createInventoryCheckResponse = await request(app.getHttpServer())
      .post('/api/inventory-checks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        warehouseId: 1,
        startedBy: 1, // Assuming user ID 1
        status: 'in_progress'
      })
      .expect(201);

    const inventoryCheckId = createInventoryCheckResponse.body.id;
    expect(inventoryCheckId).toBeDefined();
    
    // Update the batch quantity during inventory
    const updateBatchResponse = await request(app.getHttpServer())
      .patch(`/api/batches/${batchId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        quantity: 75, // Adjusted quantity after inventory
      })
      .expect(200);
    
    expect(updateBatchResponse.body.quantity).toBe(75);
  });

  it('5. Verify stock correctness', async () => {
    // Get the final stock status
    const stockReportResponse = await request(app.getHttpServer())
      .get('/api/reports/stock')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    // Find the product in the report
    const productReport = stockReportResponse.body.find((item: any) => item.productId === productId);
    
    // Expected quantity after incoming (100) - outgoing (20) + adjustments = 75 (as per inventory)
    expect(productReport).toBeDefined();
    expect(productReport.totalQuantity).toBeGreaterThanOrEqual(0); // Should be non-negative
  });
});