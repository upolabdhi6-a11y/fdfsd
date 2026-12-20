const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (!configuredUrl) {
  throw new Error("VITE_API_BASE_URL must point to the Load Balancer.");
}

export const API_BASE_URL = configuredUrl.replace(/\/+$/, "");
