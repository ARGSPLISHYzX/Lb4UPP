import { Injectable, OnModuleInit } from '@nestjs/common';
import { Counter, Gauge, Histogram, register, collectDefaultMetrics } from 'prom-client';

@Injectable()
export class MetricsService implements OnModuleInit {
  private httpRequestTotal: Counter<string>;
  private httpRequestDuration: Histogram<string>;
  private httpRequestActive: Gauge<string>;
  private dbConnectionPoolUsage: Gauge<string>;

  constructor() {
    // Initialize default metrics collection
    collectDefaultMetrics();
    
    // Create custom metrics
    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
    });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.1, 0.5, 1, 2, 5], // 0.1s, 0.5s, 1s, 2s, 5s
    });

    this.httpRequestActive = new Gauge({
      name: 'http_requests_active',
      help: 'Number of active HTTP requests',
      labelNames: ['method', 'route'],
    });

    this.dbConnectionPoolUsage = new Gauge({
      name: 'db_connection_pool_usage',
      help: 'Database connection pool usage',
      labelNames: ['pool_name'],
    });
  }

  async onModuleInit() {
    // This is called when the module is initialized
    // Default metrics are already collected
  }

  incrementHttpRequestTotal(method: string, route: string, statusCode: number) {
    this.httpRequestTotal.inc({
      method,
      route,
      status_code: statusCode.toString(),
    });
  }

  observeHttpRequestDuration(method: string, route: string, statusCode: number, durationSeconds: number) {
    this.httpRequestDuration.observe(
      { method, route, status_code: statusCode.toString() },
      durationSeconds,
    );
  }

  incrementHttpRequestActive(method: string, route: string) {
    this.httpRequestActive.inc({ method, route });
  }

  decrementHttpRequestActive(method: string, route: string) {
    this.httpRequestActive.dec({ method, route });
  }

  setDbConnectionPoolUsage(poolName: string, usage: number) {
    this.dbConnectionPoolUsage.set({ pool_name: poolName }, usage);
  }

  getMetrics() {
    return register.metrics();
  }

  resetMetrics() {
    register.resetMetrics();
  }
}