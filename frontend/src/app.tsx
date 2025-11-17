import React, { useState, useCallback } from "react";
import useMetricsStream from "./hooks/useMetricsStream";
import ServiceGrid from "./components/ServiceGrid";
import { useAppSelector } from "./store/storeHooks";

function App() {
  useMetricsStream();
  const services = useAppSelector((s) => s.metrics.serviceOrder);
  const [desiredCount, setDesiredCount] = useState<number>(
    services.length || 5
  );

  const setCount = useCallback(async (n: number) => {
    try {
      await fetch(`/config?n=${n}`);
      // server will send new metrics and /config in hook will be fetched on reconnect; we also directly update desiredCount
      setDesiredCount(n);
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <div className="min-h-screen p-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Live Metrics Dashboard</h1>
          <div className="small-muted">
            Real-time metrics for simulated services
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="small-muted mr-2">Services</div>
          <button
            className="px-3 py-1 rounded card"
            onClick={() => setCount(Math.max(1, desiredCount - 1))}
          >
            -
          </button>
          <div className="px-3">{desiredCount}</div>
          <button
            className="px-3 py-1 rounded card"
            onClick={() => setCount(desiredCount + 1)}
          >
            +
          </button>
        </div>
      </header>

      <ServiceGrid />
    </div>
  );
}

export default App;
