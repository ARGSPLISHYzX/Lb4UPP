import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ProductService } from '../services/ProductService';
import { CreateProductDto } from '../dto/CreateProductDto';
import { Product } from '../models/Product';

@Controller('api')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  async createProduct(@Body() createProductDto: CreateProductDto): Promise<Product> {
    return this.productService.create(createProductDto);
  }
}