import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { MetricsService } from '../services/MetricsService';

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  constructor(private readonly metricsService: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();

    // Track active requests
    this.metricsService.incrementHttpRequestActive(req.method, req.route?.path || req.path);

    res.on('finish', () => {
      const duration = (Date.now() - start) / 1000; // Convert to seconds
      
      // Record metrics
      this.metricsService.incrementHttpRequestTotal(
        req.method,
        req.route?.path || req.path,
        res.statusCode,
      );
      
      this.metricsService.observeHttpRequestDuration(
        req.method,
        req.route?.path || req.path,
        res.statusCode,
        duration,
      );
      
      // Decrement active requests
      this.metricsService.decrementHttpRequestActive(req.method, req.route?.path || req.path);
    });

    next();
  }
}