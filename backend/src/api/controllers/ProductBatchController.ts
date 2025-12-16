import { Controller, Get, Post, Body, ValidationPipe } from '@nestjs/common';
import { ProductService } from '../services/ProductService';
import { BatchService } from '../services/BatchService';
import { CreateBatchDto } from '../dto/CreateBatchDto';
import { Product } from '../models/Product';
import { Batch } from '../models/Batch';

@Controller('api/products-batches')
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
    @Body(ValidationPipe) createBatchDto: CreateBatchDto,
  ): Promise<Batch> {
    return this.batchService.create(createBatchDto);
  }
}