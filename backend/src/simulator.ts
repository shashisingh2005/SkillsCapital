import { Metric } from "./types";
import initialServices from "../data/services.json";

let services = [...initialServices];

function generateRandomMetrics() {
  return services.map((s) => ({
    serviceName: s.serviceName,
    cpu: Math.floor(Math.random() * 100),
    memory: Math.floor(Math.random() * 100),
    errorRate: Number((Math.random() * 10).toFixed(2)),
  }));
}

export class Simulator {
  private services: string[] = [];
  private intervalMs: number;
  private timer: NodeJS.Timeout | null = null;
  private listeners: ((m: Metric) => void)[] = [];

  constructor(n = 5, intervalMs = 1000) {
    this.intervalMs = intervalMs;
    this.setCount(n);
  }

  setCount(n: number) {
    if (n < 1) n = 1;
    this.services = Array.from({ length: n }, (_, i) => this.defaultName(i));
  }

  defaultName(i: number) {
    const base = [
      "auth",
      "payments",
      "notifications",
      "search",
      "billing",
      "users",
      "orders",
      "cache",
    ];
    return `${base[i % base.length]}-service-${i + 1}`;
  }

  getConfig() {
    return { count: this.services.length, services: this.services.slice() };
  }

  addListener(fn: (m: Metric) => void) {
    this.listeners.push(fn);
  }

  removeListener(fn: (m: Metric) => void) {
    this.listeners = this.listeners.filter((f) => f !== fn);
  }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => this.tick(), this.intervalMs);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private tick() {
    const ts = Date.now();
    for (const serviceName of this.services) {
      const m: Metric = {
        serviceName,
        cpu: this.randomWeighted(15, 90),
        memory: this.randomWeighted(20, 85),
        errorRate: Number((Math.random() * 6).toFixed(2)), // mostly small
        ts,
      };
      for (const l of this.listeners) {
        l(m);
      }
    }
  }

  // Slightly biased random to produce occasional spikes
  private randomWeighted(min: number, max: number) {
    const p = Math.random();
    // 5% chance of big spike
    if (p > 0.95)
      return Math.min(
        100,
        Math.round(min + (max - min) * (0.9 + Math.random() * 0.1))
      );
    // normal
    return Math.round(min + (max - min) * Math.pow(Math.random(), 1.2));
  }
}
