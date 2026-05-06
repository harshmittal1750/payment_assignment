import { Transaction } from "../types/payment";

export const STORAGE_KEY = "payment-gateway::transactions";
export const STORAGE_VERSION = 1;

interface StorageEnvelope {
  version: number;
  transactions: Transaction[];
}

export function loadTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StorageEnvelope;
    if (!parsed || parsed.version !== STORAGE_VERSION) return [];
    if (!Array.isArray(parsed.transactions)) return [];
    return parsed.transactions;
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === "undefined") return;
  try {
    const envelope: StorageEnvelope = {
      version: STORAGE_VERSION,
      transactions,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    return;
  }
}
