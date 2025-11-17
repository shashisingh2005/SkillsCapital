import { useEffect, useRef } from "react";
import { useAppDispatch } from "../store/storeHooks";
import { upsertMetric, setServices } from "../store/metricsSlice";
import { Metric } from "../types";

const STREAM_URL = "/metrics/stream";
const CONFIG_URL = "/config";

export default function useMetricsStream() {
  const dispatch = useAppDispatch();
  const esRef = useRef<EventSource | null>(null);
  const reconnectTimer = useRef<number | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const r = await fetch(CONFIG_URL);
        const json = await r.json();
        if (json.services && Array.isArray(json.services)) {
          dispatch(setServices(json.services));
        }
      } catch (err) {
        console.error("config fetch error", err);
      }
    };

    fetchConfig();

    const connect = () => {
      const es = new EventSource(STREAM_URL);
      esRef.current = es;

      es.addEventListener("metric", (ev: MessageEvent) => {
        try {
          const m = JSON.parse(ev.data) as Metric;
          dispatch(upsertMetric(m));
        } catch (err) {
          console.error("parse metric", err);
        }
      });

      es.onerror = () => {
        console.warn("EventSource error -> reconnecting in 2s");
        es.close();
        if (reconnectTimer.current) window.clearTimeout(reconnectTimer.current);
        reconnectTimer.current = window.setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      if (esRef.current) esRef.current.close();
      if (reconnectTimer.current) window.clearTimeout(reconnectTimer.current);
    };
  }, [dispatch]);
}
