import { Controller, Get, Patch, Body, Param } from '@nestjs/common';
import { SettingsService } from '../services/SettingsService';

interface UpdateSettingsDto {
  inventoryTolerance?: number;
  lowStockThreshold?: number;
}

@Controller('api')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('settings')
  async getSettings() {
    return await this.settingsService.getAllSettings();
  }

  @Patch('settings')
  async updateSettings(@Body() updateSettingsDto: UpdateSettingsDto) {
    return await this.settingsService.updateSettings(updateSettingsDto);
  }
}