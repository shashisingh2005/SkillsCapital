import React, { useState, useMemo } from "react";
import { Metric } from "../types";
import ServiceModal from "./ServiceModal";

interface Props {
  record: {
    serviceName: string;
    latest: Metric | null;
    history: Metric[];
  };
}

function getAlertColor(cpu: number | null, errorRate: number | null) {
  if (cpu === null) return "var(--muted)";
  if (cpu > 80 || (errorRate !== null && errorRate > 5)) return "var(--red)";
  if (cpu >= 60) return "var(--yellow)";
  return "var(--green)";
}

const ServiceCard: React.FC<Props> = ({ record }) => {
  const [open, setOpen] = useState(false);
  const latest = record.latest;
  const color = useMemo(
    () => getAlertColor(latest?.cpu ?? null, latest?.errorRate ?? null),
    [latest]
  );

  return (
    <>
      <div className="card cursor-pointer" onClick={() => setOpen(true)}>
        <div className="flex justify-between items-start">
          <div>
            <div className="text-lg font-medium">{record.serviceName}</div>
            <div className="small-muted">
              Last: {latest ? new Date(latest.ts).toLocaleTimeString() : "—"}
            </div>
          </div>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 7,
              background: color,
            }}
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-3">
          <div>
            <div className="text-sm small-muted">CPU</div>
            <div className="text-xl">{latest ? `${latest.cpu}%` : "—"}</div>
          </div>
          <div>
            <div className="text-sm small-muted">Memory</div>
            <div className="text-xl">{latest ? `${latest.memory}%` : "—"}</div>
          </div>
          <div>
            <div className="text-sm small-muted">Errors</div>
            <div className="text-xl">
              {latest ? `${latest.errorRate}%` : "—"}
            </div>
          </div>
        </div>
      </div>

      {open && <ServiceModal onClose={() => setOpen(false)} record={record} />}
    </>
  );
};

export default React.memo(ServiceCard);
