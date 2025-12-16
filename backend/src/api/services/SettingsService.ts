import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from '../models/Setting';

export interface SettingsUpdateDto {
  inventoryTolerance?: number;
  lowStockThreshold?: number;
}

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private settingRepository: Repository<Setting>,
  ) {}

  async getAllSettings() {
    // Return all settings including the new notification settings
    const settings = await this.settingRepository.find();
    
    // Get the specific notification settings
    const inventoryToleranceSetting = settings.find(s => s.key === 'inventory_tolerance');
    const lowStockThresholdSetting = settings.find(s => s.key === 'low_stock_threshold');
    
    // Also check for the direct fields on the setting model
    return {
      inventoryTolerance: inventoryToleranceSetting?.value ? parseFloat(inventoryToleranceSetting.value) : 0.05,
      lowStockThreshold: lowStockThresholdSetting?.value ? parseInt(lowStockThresholdSetting.value, 10) : 10,
    };
  }

  async updateSettings(updateSettingsDto: SettingsUpdateDto) {
    const promises = [];

    if (updateSettingsDto.inventoryTolerance !== undefined) {
      promises.push(
        this.settingRepository.update(
          { key: 'inventory_tolerance' },
          { value: updateSettingsDto.inventoryTolerance.toString() }
        )
      );
    }

    if (updateSettingsDto.lowStockThreshold !== undefined) {
      promises.push(
        this.settingRepository.update(
          { key: 'low_stock_threshold' },
          { value: updateSettingsDto.lowStockThreshold.toString() }
        )
      );
    }

    await Promise.all(promises);

    return await this.getAllSettings();
  }
}