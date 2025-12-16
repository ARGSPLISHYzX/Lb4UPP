import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TemplateDocument } from '../models/TemplateDocument';

export interface CreateTemplateDto {
  name: string;
  templateType: string;
  content: string;
}

export interface UpdateTemplateDto {
  name?: string;
  templateType?: string;
  content?: string;
}

@Injectable()
export class TemplateDocumentService {
  constructor(
    @InjectRepository(TemplateDocument)
    private templateDocumentRepository: Repository<TemplateDocument>,
  ) {}

  async findAll(): Promise<TemplateDocument[]> {
    return await this.templateDocumentRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findById(id: number): Promise<TemplateDocument | null> {
    return await this.templateDocumentRepository.findOne({
      where: { id },
    });
  }

  async findByType(templateType: string): Promise<TemplateDocument | null> {
    return await this.templateDocumentRepository.findOne({
      where: { templateType },
    });
  }

  async create(createTemplateDto: CreateTemplateDto): Promise<TemplateDocument> {
    const template = new TemplateDocument();
    template.name = createTemplateDto.name;
    template.templateType = createTemplateDto.templateType;
    template.content = createTemplateDto.content;

    return await this.templateDocumentRepository.save(template);
  }

  async update(id: number, updateTemplateDto: UpdateTemplateDto): Promise<TemplateDocument | null> {
    const template = await this.findById(id);
    
    if (!template) {
      return null;
    }

    if (updateTemplateDto.name) {
      template.name = updateTemplateDto.name;
    }

    if (updateTemplateDto.templateType) {
      template.templateType = updateTemplateDto.templateType;
    }

    if (updateTemplateDto.content) {
      template.content = updateTemplateDto.content;
    }

    return await this.templateDocumentRepository.save(template);
  }

  async delete(id: number): Promise<boolean> {
    const template = await this.findById(id);
    
    if (!template) {
      return false;
    }

    await this.templateDocumentRepository.remove(template);
    return true;
  }
}