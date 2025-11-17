import React from "react";
import { Metric } from "../types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Props {
  record: {
    serviceName: string;
    latest: Metric | null;
    history: Metric[];
  };
  onClose: () => void;
}

const ServiceModal: React.FC<Props> = ({ record, onClose }) => {
  const data = record.history.map((m) => ({
    time: new Date(m.ts).toLocaleTimeString(),
    cpu: m.cpu,
    memory: m.memory,
    errorRate: m.errorRate,
  }));

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
      <div className="card z-10 max-w-3xl w-full bg-white">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-xl">{record.serviceName}</h3>
            <div className="small-muted">
              Last {data.length} readings (≈{data.length}s)
            </div>
          </div>
          <button onClick={onClose} className="small-muted">
            Close
          </button>
        </div>

        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="time" tick={{ fill: "white" }} />
              <YAxis tick={{ fill: "white" }} domain={[0, 100]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="cpu"
                stroke="#60a5fa"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="memory"
                stroke="#10b981"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ServiceModal);
