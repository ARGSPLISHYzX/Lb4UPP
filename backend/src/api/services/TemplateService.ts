import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TemplateDocument } from '../models/TemplateDocument';

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(TemplateDocument)
    private templateRepository: Repository<TemplateDocument>,
  ) {}

  async getTemplateByType(templateType: string): Promise<TemplateDocument | null> {
    return await this.templateRepository.findOne({
      where: { templateType },
    });
  }

  async getInventoryActTemplate(): Promise<TemplateDocument | null> {
    return await this.getTemplateByType('inventory_act');
  }

  async getAllTemplates(): Promise<TemplateDocument[]> {
    return await this.templateRepository.find();
  }

  async createTemplate(
    name: string,
    templateType: string,
    content: string,
    createdById?: number,
  ): Promise<TemplateDocument> {
    const template = new TemplateDocument();
    template.name = name;
    template.templateType = templateType;
    template.content = content;
    if (createdById) {
      template.createdById = createdById;
    }

    return await this.templateRepository.save(template);
  }
}