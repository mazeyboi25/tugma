import { backendContracts } from "./contracts";

export function createBackendAdapter(client) {
  return {
    contracts: backendContracts,
    async call(name, payload) {
      if (!client) {
        throw new Error("Backend client is not configured yet.");
      }
      return client(name, payload);
    },
  };
}
