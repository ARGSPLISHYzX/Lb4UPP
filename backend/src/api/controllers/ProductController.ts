import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ProductService } from '../services/ProductService';
import { CreateProductDto } from '../dto/CreateProductDto';
import { Product } from '../models/Product';
import { AdminGuard } from '../guards/AdminGuard';
import { ApiTags, ApiResponse, ApiOperation, ApiBearerAuth, ApiParam, ApiBody } from '@nestjs/swagger';

@ApiTags('products')
@Controller('api')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('products')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать новый товар' })
  @ApiResponse({ status: 201, description: 'Товар успешно создан.', type: Product })
  @ApiResponse({ status: 400, description: 'Неверные данные' })
  @ApiResponse({ status: 403, description: 'Нет доступа' })
  @ApiBody({ type: CreateProductDto })
  @HttpCode(HttpStatus.CREATED)
  async createProduct(@Body() createProductDto: CreateProductDto): Promise<Product> {
    return await this.productService.create(createProductDto);
  }

  @Get('products')
  @ApiOperation({ summary: 'Получить все товары' })
  @ApiResponse({ status: 200, description: 'Список товаров', type: [Product] })
  async getAllProducts(): Promise<Product[]> {
    return await this.productService.findAll();
  }

  @Get('products/:id')
  @ApiOperation({ summary: 'Получить товар по ID' })
  @ApiParam({ name: 'id', description: 'ID товара' })
  @ApiResponse({ status: 200, description: 'Информация о товаре', type: Product })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  async getProductById(@Param('id') id: string): Promise<Product> {
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      throw new Error('Invalid product ID');
    }
    
    const product = await this.productService.findById(productId);
    if (!product) {
      throw new Error(`Product with ID ${productId} not found`);
    }
    
    return product;
  }

  @Put('products/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить товар' })
  @ApiParam({ name: 'id', description: 'ID товара' })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({ status: 200, description: 'Товар успешно обновлён', type: Product })
  @ApiResponse({ status: 400, description: 'Неверные данные' })
  @ApiResponse({ status: 403, description: 'Нет доступа' })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  async updateProduct(
    @Param('id') id: string, 
    @Body() updateProductDto: Partial<CreateProductDto>
  ): Promise<Product> {
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      throw new Error('Invalid product ID');
    }
    
    const product = await this.productService.update(productId, updateProductDto);
    if (!product) {
      throw new Error(`Product with ID ${productId} not found`);
    }
    
    return product;
  }

  @Delete('products/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить товар' })
  @ApiParam({ name: 'id', description: 'ID товара' })
  @ApiResponse({ status: 200, description: 'Товар успешно удалён' })
  @ApiResponse({ status: 403, description: 'Нет доступа' })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  async deleteProduct(@Param('id') id: string): Promise<void> {
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      throw new Error('Invalid product ID');
    }
    
    const deleted = await this.productService.delete(productId);
    if (!deleted) {
      throw new Error(`Product with ID ${productId} not found`);
    }
  }
  
  @Get('products')
  @ApiOperation({ summary: 'Поиск товаров с фильтрацией' })
  @ApiResponse({ status: 200, description: 'Список товаров', type: [Product] })
  async findProducts(
    @Query('sku') sku?: string,
    @Query('name') name?: string,
    @Query('category') category?: string,
    @Query('warehouseId') warehouseId?: string,
  ): Promise<Product[]> {
    const options: any = {};
    if (sku) options.sku = sku;
    if (name) options.name = name;
    if (category) options.category = category;
    if (warehouseId) options.warehouseId = parseInt(warehouseId, 10);
    
    return await this.productService.findByOptions(options);
  }
}