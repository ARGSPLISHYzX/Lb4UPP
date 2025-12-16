import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { LoggingInterceptor } from './interceptors/LoggingInterceptor';

// Controllers
import { ProductController } from './controllers/ProductController';
import { BatchController } from './controllers/BatchController';
import { UserController } from './controllers/UserController';
import { AuthController } from './controllers/AuthController';
import { ReportController } from './controllers/ReportController';
import { DocumentController } from './controllers/DocumentController';
import { MovementController } from './controllers/MovementController';
import { MetricsController } from './controllers/MetricsController';

// Services
import { ProductService } from './services/ProductService';
import { BatchService } from './services/BatchService';
import { UserService } from './services/UserService';
import { AuthService } from './services/AuthService';
import { ReportService } from './services/ReportService';
import { DocumentService } from './services/DocumentService';
import { MovementService } from './services/MovementService';
import { MetricsService } from './services/MetricsService';
import { NotificationService } from './services/NotificationService';
import { TelegramService } from './services/TelegramService';
import { ExpiredReportService } from './services/ExpiredReportService';
import { StockReportService } from './services/StockReportService';
import { TemplateService } from './services/TemplateService';
import { InventoryCheckService } from './services/InventoryCheckService';

// Models
import { Product } from '../models/Product';
import { Batch } from '../models/Batch';
import { User } from '../models/User';
import { Profile } from '../models/Profile';
import { Role } from '../models/Role';
import { Location } from '../models/Location';
import { Warehouse } from '../models/Warehouse';
import { Document } from '../models/Document';
import { DocumentItem } from '../models/DocumentItem';
import { LocationHistory } from '../models/LocationHistory';
import { SystemLog } from '../models/SystemLog';
import { Setting } from '../models/Setting';
import { TemplateDocument } from '../models/TemplateDocument';
import { InventoryCheck } from '../models/InventoryCheck';
import { InventoryItem } from '../models/InventoryItem';
import { AuthLog } from '../models/AuthLog';

// Guards
import { AdminGuard } from './guards/AdminGuard';
import { JwtAuthGuard } from './guards/JwtAuthGuard';

// Middleware
import { MetricsMiddleware } from './middleware/MetricsMiddleware';
import { SanitizerMiddleware } from './middleware/SanitizerMiddleware';

// Interceptors
import { TransformInterceptor } from './interceptors/TransformInterceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      username: process.env.DB_USERNAME || 'warehouse_user',
      password: process.env.DB_PASSWORD || 'warehouse_password',
      database: process.env.DB_NAME || 'warehouse_db',
      entities: [
        Product,
        Batch,
        User,
        Profile,
        Role,
        Location,
        Warehouse,
        Document,
        DocumentItem,
        LocationHistory,
        SystemLog,
        Setting,
        TemplateDocument,
        InventoryCheck,
        InventoryItem,
        AuthLog,
      ],
      synchronize: true, // Should be false in production
      logging: true,
    }),
    TypeOrmModule.forFeature([
      Product,
      Batch,
      User,
      Profile,
      Role,
      Location,
      Warehouse,
      Document,
      DocumentItem,
      LocationHistory,
      SystemLog,
      Setting,
      TemplateDocument,
      InventoryCheck,
      InventoryItem,
      AuthLog,
    ]),
  ],
  controllers: [
    ProductController,
    BatchController,
    UserController,
    AuthController,
    ReportController,
    DocumentController,
    MovementController,
    MetricsController,
  ],
  providers: [
    ProductService,
    BatchService,
    UserService,
    AuthService,
    ReportService,
    DocumentService,
    MovementService,
    MetricsService,
    NotificationService,
    TelegramService,
    ExpiredReportService,
    StockReportService,
    TemplateService,
    InventoryCheckService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AdminGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(MetricsMiddleware, SanitizerMiddleware)
      .forRoutes('*'); // Apply to all routes
  }
  
  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    // Initialize swagger docs
    const config = new DocumentBuilder()
      .setTitle('Warehouse Management API')
      .setDescription('API documentation for warehouse management system')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }
}