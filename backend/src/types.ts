export interface Metric {
  serviceName: string;
  cpu: number;
  memory: number;
  errorRate: number;
  ts?: number;
}
