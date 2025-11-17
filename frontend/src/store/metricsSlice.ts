import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Metric } from "../types";

interface ServiceHistory {
  serviceName: string;
  latest: Metric | null;
  history: Metric[]; // last up to 30 points
}

interface MetricsState {
  services: Record<string, ServiceHistory>;
  serviceOrder: string[]; // ordering of known services
}

const initialState: MetricsState = {
  services: {},
  serviceOrder: [],
};

const MAX_HISTORY = 30;

const slice = createSlice({
  name: "metrics",
  initialState,
  reducers: {
    upsertMetric(state, action: PayloadAction<Metric>) {
      const m = action.payload;
      let record = state.services[m.serviceName];
      if (!record) {
        record = { serviceName: m.serviceName, latest: m, history: [] };
        state.services[m.serviceName] = record;
        state.serviceOrder.push(m.serviceName);
      }
      record.latest = m;
      record.history.push(m);
      if (record.history.length > MAX_HISTORY) record.history.shift();
    },
    setServices(state, action: PayloadAction<string[]>) {
      const names = action.payload;
      // Add new services
      for (const n of names) {
        if (!state.services[n]) {
          state.services[n] = { serviceName: n, latest: null, history: [] };
          state.serviceOrder.push(n);
        }
      }
      // Remove missing services
      for (const existing of Object.keys(state.services)) {
        if (!names.includes(existing)) {
          delete state.services[existing];
          state.serviceOrder = state.serviceOrder.filter((s) => s !== existing);
        }
      }
    },
    clearAll(state) {
      state.services = {};
      state.serviceOrder = [];
    },
  },
});

export const { upsertMetric, setServices, clearAll } = slice.actions;
export default slice.reducer;
