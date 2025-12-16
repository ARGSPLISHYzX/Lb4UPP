import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../../src/api/models/User';
import { Repository } from 'typeorm';

describe('Admin Panel E2E Tests', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let adminToken: string;
  let regularUserToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideProvider(getRepositoryToken(User))
    .useValue({
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    })
    .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    userRepository = app.get<Repository<User>>(getRepositoryToken(User));
  });

  beforeEach(async () => {
    // Clear any existing test data
    jest.clearAllMocks();
    
    // Create mock admin user and regular user
    jest.spyOn(userRepository, 'findOne').mockImplementation((options: any) => {
      if (options.where.login === 'admin') {
        return Promise.resolve({
          id: 1,
          login: 'admin',
          passwordHash: '$2b$10$...', // Mock hashed password
          roleId: 1, // Assuming role ID 1 is admin
          role: { id: 1, name: 'admin' }
        } as User);
      } else if (options.where.login === 'regular') {
        return Promise.resolve({
          id: 2,
          login: 'regular',
          passwordHash: '$2b$10$...', // Mock hashed password
          roleId: 2, // Assuming role ID 2 is regular user
          role: { id: 2, name: 'operator' }
        } as User);
      }
      return Promise.resolve(null);
    });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Admin Panel Access Control', () => {
    it('should allow admin access to user management', async () => {
      // Mock admin authentication
      const adminLoginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ login: 'admin', password: 'password' })
        .expect(200);

      // Access users endpoint as admin
      const response = await request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should deny non-admin access to user management', async () => {
      // Mock regular user authentication
      const regularLoginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ login: 'regular', password: 'password' })
        .expect(200);

      // Try to access users endpoint as non-admin
      await request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', `Bearer ${regularUserToken}`)
        .expect(403);
    });
  });

  describe('User Creation E2E', () => {
    it('should create a new user via admin panel', async () => {
      // Authenticate as admin first
      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ login: 'admin', password: 'password' });

      expect(loginResponse.status).toBe(200);
      const { accessToken } = loginResponse.body;

      // Create a new user
      const newUser = {
        fullName: 'Test User',
        email: 'test@example.com',
        role: 'operator',
        status: 'active',
      };

      const response = await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(newUser)
        .expect(201);

      expect(response.body.fullName).toBe(newUser.fullName);
      expect(response.body.email).toBe(newUser.email);
      expect(response.body.role).toBe(newUser.role);
    });

    it('should validate required fields when creating a user', async () => {
      // Authenticate as admin first
      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ login: 'admin', password: 'password' });

      expect(loginResponse.status).toBe(200);
      const { accessToken } = loginResponse.body;

      // Try to create a user without required fields
      const incompleteUser = {
        fullName: '', // Empty is not allowed
        email: 'test@example.com',
        role: 'operator',
        status: 'active',
      };

      await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(incompleteUser)
        .expect(400);
    });

    it('should list the newly created user in the users table', async () => {
      // Authenticate as admin first
      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ login: 'admin', password: 'password' });

      expect(loginResponse.status).toBe(200);
      const { accessToken } = loginResponse.body;

      // Get the list of users
      const response = await request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      const newUserFound = response.body.some(
        (user: any) => user.fullName === 'Test User' && user.email === 'test@example.com'
      );
      expect(newUserFound).toBe(true);
    });
  });
});