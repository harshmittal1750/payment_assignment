"use client";

import { create } from "zustand";
import { MAX_RETRIES } from "../utils/transaction";
import {
  PaymentFailureReason,
  PaymentResult,
  PaymentStatus,
  Transaction,
} from "../types/payment";
import { loadTransactions, saveTransactions } from "../utils/storage";

interface CurrentPayment {
  transactionId: string;
  attempts: number;
  status: PaymentStatus;
  failureReason?: PaymentFailureReason | string;
  authCode?: string;
  errorMessage?: string;
}

interface PaymentStoreState {
  hydrated: boolean;
  transactions: Transaction[];
  current: CurrentPayment | null;
  hydrate: () => void;
  startAttempt: (transaction: Transaction) => void;
  applyResult: (result: PaymentResult, completedAt: string) => void;
  restoreFromTransaction: (transaction: Transaction) => void;
  resetCurrent: () => void;
  canRetry: () => boolean;
  getTransaction: (id: string) => Transaction | undefined;
}

function upsertTransaction(
  list: Transaction[],
  next: Transaction,
): Transaction[] {
  const idx = list.findIndex((t) => t.id === next.id);
  if (idx === -1) return [next, ...list];
  const copy = list.slice();
  copy[idx] = next;
  return copy;
}

export const usePaymentStore = create<PaymentStoreState>()((set, get) => ({
  hydrated: false,
  transactions: [],
  current: null,

  hydrate: () => {
    if (get().hydrated) return;
    set({ hydrated: true, transactions: loadTransactions() });
  },

  startAttempt: (transaction) => {
    set((state) => {
      const transactions = upsertTransaction(state.transactions, transaction);
      saveTransactions(transactions);
      return {
        transactions,
        current: {
          transactionId: transaction.id,
          attempts: transaction.attempts,
          status: "processing",
        },
      };
    });
  },

  applyResult: (result, completedAt) => {
    set((state) => {
      if (!state.current) return state;
      const id = state.current.transactionId;
      const existing = state.transactions.find((t) => t.id === id);
      if (!existing) return state;

      let nextStatus: PaymentStatus = "failed";
      let failureReason: string | undefined;
      let authCode: string | undefined;
      let errorMessage: string | undefined;

      if (result.kind === "success") {
        nextStatus = "success";
        authCode = result.data.authCode;
      } else if (result.kind === "failed") {
        nextStatus = "failed";
        failureReason = result.data.reason;
      } else if (result.kind === "timeout") {
        nextStatus = "timeout";
        failureReason = "Request timed out";
      } else {
        nextStatus = "failed";
        failureReason = result.message;
        errorMessage = result.message;
      }

      const updated: Transaction = {
        ...existing,
        status: nextStatus,
        updatedAt: completedAt,
        failureReason,
        authCode,
      };

      const transactions = upsertTransaction(state.transactions, updated);
      saveTransactions(transactions);

      return {
        transactions,
        current: {
          transactionId: id,
          attempts: state.current.attempts,
          status: nextStatus,
          failureReason,
          authCode,
          errorMessage,
        },
      };
    });
  },

  restoreFromTransaction: (transaction) => {
    set({
      current: {
        transactionId: transaction.id,
        attempts: transaction.attempts,
        status: transaction.status,
        failureReason: transaction.failureReason,
        authCode: transaction.authCode,
      },
    });
  },

  resetCurrent: () => set({ current: null }),

  canRetry: () => {
    const cur = get().current;
    if (!cur) return false;
    if (cur.status === "success") return false;
    return cur.attempts < MAX_RETRIES;
  },

  getTransaction: (id) => get().transactions.find((t) => t.id === id),
}));
