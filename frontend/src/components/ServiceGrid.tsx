import React, { useMemo } from "react";
import { useAppSelector } from "../store/storeHooks";
import ServiceCard from "./ServiceCard";

const ServiceGrid: React.FC = () => {
  const servicesOrder = useAppSelector((s) => s.metrics.serviceOrder);
  const services = useAppSelector((s) => s.metrics.services);

  const cards = useMemo(() => {
    return servicesOrder.map((name) => {
      const record = services[name];
      return <ServiceCard key={name} record={record} />;
    });
  }, [servicesOrder, services]);

  return (
    <main>
      <div
        className="grid gap-4"
        style={{ gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))" }}
      >
        {cards}
      </div>
    </main>
  );
};

export default React.memo(ServiceGrid);
