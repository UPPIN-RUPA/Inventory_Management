import { Config, PaginatedResponse } from "./types";

export const DEFAULT_CONFIG: Config = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
  username: "admin",
  password: "admin123",
};

const STORAGE_KEY = "inventory-management-config";

export const emptyPage = <T, F>(filters: F): PaginatedResponse<T> & { filters: F } => ({
  items: [],
  page: 0,
  pageSize: 20,
  totalItems: 0,
  totalPages: 0,
  filters,
});

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(`${value}T00:00:00`));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function extractErrorMessage(data: unknown) {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  if (typeof record.message === "string") return record.message;
  if (Array.isArray(record.errors)) return record.errors.join(", ");
  return null;
}

export function loadConfig(): Config {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) } as Config;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function persistConfig(config: Config) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
