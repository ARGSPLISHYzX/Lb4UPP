import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as validator from 'validator';

@Injectable()
export class SanitizerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Sanitize all string values in the request body
    if (req.body && typeof req.body === 'object') {
      req.body = this.sanitizeObject(req.body);
    }

    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
      req.query = this.sanitizeObject(req.query);
    }

    // Sanitize URL parameters
    if (req.params && typeof req.params === 'object') {
      req.params = this.sanitizeObject(req.params);
    }

    next();
  }

  private sanitizeObject(obj: any): any {
    if (typeof obj === 'string') {
      // Sanitize string values
      return validator.escape(validator.stripTags(obj));
    } else if (Array.isArray(obj)) {
      // Sanitize array elements
      return obj.map(item => this.sanitizeObject(item));
    } else if (obj && typeof obj === 'object') {
      // Sanitize object properties
      const sanitizedObj: any = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitizedObj[key] = this.sanitizeObject(value);
      }
      return sanitizedObj;
    } else {
      // Return primitive values unchanged
      return obj;
    }
  }
}