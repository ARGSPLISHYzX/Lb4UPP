import { Controller, Get, Post, Body } from '@nestjs/common';
import { ProductService } from '../services/ProductService';
import { BatchService } from '../services/BatchService';
import { ZodValidationPipe } from '../pipes/ZodValidationPipe';
import { CreateBatchSchema } from '../validation/validationSchemas';
import { Product } from '../models/Product';
import { Batch } from '../models/Batch';

@Controller('api')
export class ProductBatchController {
  constructor(
    private readonly productService: ProductService,
    private readonly batchService: BatchService,
  ) {}

  @Get('products')
  async getAllProducts(): Promise<Product[]> {
    return this.productService.findAll();
  }

  @Post('batches')
  async createBatch(
    @Body(new ZodValidationPipe(CreateBatchSchema)) createBatchDto: any,
  ): Promise<Batch> {
    return this.batchService.create(createBatchDto);
  }
}