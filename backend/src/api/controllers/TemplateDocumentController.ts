import { Controller, Get, Post, Put, Delete, Param, Body, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { TemplateDocumentService } from '../services/TemplateDocumentService';
import { CreateTemplateDto, UpdateTemplateDto } from '../services/TemplateDocumentService';

@Controller('api/templates')
export class TemplateDocumentController {
  constructor(
    private readonly templateDocumentService: TemplateDocumentService,
  ) {}

  @Get()
  async findAll() {
    return await this.templateDocumentService.findAll();
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    const template = await this.templateDocumentService.findById(Number(id));
    if (!template) {
      throw new Error(`Template with ID ${id} not found`);
    }
    return template;
  }

  @Get('type/:type')
  async findByType(@Param('type') type: string) {
    const template = await this.templateDocumentService.findByType(type);
    if (!template) {
      throw new Error(`Template with type ${type} not found`);
    }
    return template;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTemplateDto: CreateTemplateDto) {
    return await this.templateDocumentService.create(createTemplateDto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateTemplateDto: UpdateTemplateDto) {
    const updatedTemplate = await this.templateDocumentService.update(
      Number(id),
      updateTemplateDto,
    );
    
    if (!updatedTemplate) {
      throw new Error(`Template with ID ${id} not found`);
    }
    
    return updatedTemplate;
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    const deleted = await this.templateDocumentService.delete(Number(id));
    
    if (!deleted) {
      throw new Error(`Template with ID ${id} not found`);
    }
    
    return { message: 'Template deleted successfully' };
  }
}