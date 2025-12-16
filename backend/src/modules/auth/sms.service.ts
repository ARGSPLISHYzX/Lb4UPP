import { Injectable } from '@nestjs/common';

@Injectable()
export class SmsService {
  async send(phone: string, message: string): Promise<void> {
    // Mock implementation: log the message to console instead of sending real SMS
    console.log(`SMS to ${phone}: ${message}`);
  }
}