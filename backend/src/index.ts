import express from "express";
import cors from "cors";
import { Simulator } from "./simulator";
import { Metric } from "./types";
import path from "path";

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const DEFAULT_SERVICES = process.env.DEFAULT_SERVICES
  ? Number(process.env.DEFAULT_SERVICES)
  : 5;

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend static if built into "static" folder
const staticDir = path.join(__dirname, "static");
app.use(express.static(staticDir));

// Simulator instance (single server that simulates N services)
const simulator = new Simulator(DEFAULT_SERVICES, 1000);

// /config: returns configuration and allows to set number of services via query param ?n=10 (GET)
app.get("/config", (req, res) => {
  const nStr = req.query.n as string | undefined;
  if (nStr) {
    const n = parseInt(nStr, 10);
    if (!isNaN(n) && n >= 1) {
      simulator.setCount(n);
    }
  }
  return res.json(simulator.getConfig());
});

// SSE endpoint for metrics: GET /metrics/stream
app.get("/metrics/stream", (req, res) => {
  // set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const send = (m: Metric) => {
    // send as event 'metric'
    res.write(`event: metric\n`);
    res.write(`data: ${JSON.stringify(m)}\n\n`);
  };

  // Add listener
  simulator.addListener(send);
  // If this is the first client, start simulator
  simulator.start();

  // keep alive ping every 15s (SSE best practice)
  const keepAlive = setInterval(() => {
    res.write(`:\n`); // comment ping
  }, 15000);

  req.on("close", () => {
    clearInterval(keepAlive);
    simulator.removeListener(send);
    // If no more clients, simulator may continue, but we keep it running to allow quick reconnects.
    // Alternatively, we could check active listeners and stop simulator when zero.
  });
});

// fallback to index.html for SPA routes
app.get("*", (req, res) => {
  res.sendFile(path.join(staticDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  console.log(`GET /config  GET /metrics/stream`);
});
