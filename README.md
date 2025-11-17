# Live Metrics Dashboard

A full-stack TypeScript app that simulates and streams live health metrics for multiple backend services.  
Frontend: React + TypeScript + Redux Toolkit + Tailwind.  
Backend: Node.js + Express + TypeScript using Server-Sent Events (SSE).

---

## Features

- Backend simulates N services (default: 5) and emits a metric per service every second.
- SSE endpoint `/metrics/stream` streams `metric` events for each service.
- `/config` returns current config and accepts `?n=<number>` to change simulated service count.
- React dashboard displays services in a responsive grid with color-coded alerts:
  - Red: `cpu > 80%` or `errorRate > 5%`
  - Yellow: `cpu >= 60%`
  - Green otherwise
- Click a card to open a modal showing the last 30 seconds of metrics for that service (line chart).
- Redux Toolkit stores latest metrics and history per service.
- Performance optimizations: React.memo, useMemo, efficient store updates, SSE reconnect.

---

## Local development

### Prerequisites

- Node.js 18+ / npm
- (optional) Docker

### Run backend (dev)

```bash
# from /live-metrics-dashboard/backend
npm install
npm run dev
# Server runs on http://localhost:4000
```
