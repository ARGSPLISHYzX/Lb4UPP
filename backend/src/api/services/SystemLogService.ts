import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemLog } from '../models/SystemLog';

export interface LogEventOptions {
  level?: string;
  source?: string;
  additionalData?: Record<string, any>;
}

@Injectable()
export class SystemLogService {
  constructor(
    @InjectRepository(SystemLog)
    private systemLogRepository: Repository<SystemLog>,
  ) {}

  async logEvent(
    level: string, 
    userId: number, 
    message: string, 
    additionalData?: Record<string, any>
  ): Promise<SystemLog> {
    const systemLog = new SystemLog();
    systemLog.level = level;
    systemLog.userId = userId; // Assuming we store user_id as userId
    systemLog.message = message;
    systemLog.source = additionalData?.source || 'system';
    systemLog.additionalData = additionalData; // Store any additional data as JSON

    return await this.systemLogRepository.save(systemLog);
  }

  async getLogs(userId?: number, level?: string, limit: number = 50): Promise<SystemLog[]> {
    const queryBuilder = this.systemLogRepository.createQueryBuilder('log')
      .orderBy('log.createdAt', 'DESC')
      .limit(limit);

    if (userId) {
      queryBuilder.andWhere('log.userId = :userId', { userId });
    }

    if (level) {
      queryBuilder.andWhere('log.level = :level', { level });
    }

    return await queryBuilder.getMany();
  }
}