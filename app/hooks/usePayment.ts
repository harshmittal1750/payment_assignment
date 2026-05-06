"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePaymentStore } from "../store/payment";
import {
  PaymentFormValues,
  PaymentResult,
  PaymentStatus,
  Transaction,
} from "../types/payment";
import {
  buildPayload,
  buildPendingTransaction,
  generateTransactionId,
  MAX_RETRIES,
} from "../utils/transaction";
import {
  createPaymentSignal,
  RESUME_TIMEOUT_MS,
  resumePayment,
  submitPayment,
} from "../utils/api";

interface UsePaymentResult {
  submit: (values: PaymentFormValues) => Promise<PaymentResult | null>;
  retry: (values: PaymentFormValues) => Promise<PaymentResult | null>;
  startNewTransaction: () => void;
  attempts: number;
  maxAttempts: number;
  status: PaymentStatus;
  inFlight: boolean;
  failureReason?: string;
  authCode?: string;
  errorMessage?: string;
  transactionId: string | null;
  resuming: boolean;
}

export function usePayment(): UsePaymentResult {
  const startAttempt = usePaymentStore((s) => s.startAttempt);
  const applyResult = usePaymentStore((s) => s.applyResult);
  const resetCurrent = usePaymentStore((s) => s.resetCurrent);
  const restoreFromTransaction = usePaymentStore(
    (s) => s.restoreFromTransaction,
  );
  const current = usePaymentStore((s) => s.current);
  const hydrated = usePaymentStore((s) => s.hydrated);
  const transactions = usePaymentStore((s) => s.transactions);

  const transactionId = current?.transactionId ?? null;

  const [inFlight, setInFlight] = useState(false);
  const [resuming, setResuming] = useState(false);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const resumedRef = useRef(false);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const runAttempt = useCallback(
    async (values: PaymentFormValues, txId: string, attempt: number) => {
      if (inFlightRef.current) return null;
      inFlightRef.current = true;
      setInFlight(true);

      const payload = buildPayload(values, txId, attempt);
      const now = new Date().toISOString();
      startAttempt(buildPendingTransaction({ ...payload, attempt }, now));

      const { signal, timeoutId, controller } = createPaymentSignal();
      abortRef.current = controller;

      const minProcessing = new Promise<void>((resolve) =>
        setTimeout(resolve, 2000),
      );

      try {
        const [result] = await Promise.all([
          submitPayment(payload, signal),
          minProcessing,
        ]);
        clearTimeout(timeoutId);
        applyResult(result, new Date().toISOString());
        return result;
      } finally {
        abortRef.current = null;
        inFlightRef.current = false;
        setInFlight(false);
      }
    },
    [applyResult, startAttempt],
  );

  const resumeAttempt = useCallback(
    async (stuck: Transaction) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setInFlight(true);
      setResuming(true);
      startAttempt({ ...stuck, status: "processing" });

      const { signal, timeoutId, controller } =
        createPaymentSignal(RESUME_TIMEOUT_MS);
      abortRef.current = controller;

      try {
        const result = await resumePayment(stuck.id, signal);
        clearTimeout(timeoutId);
        applyResult(result, new Date().toISOString());
      } finally {
        abortRef.current = null;
        inFlightRef.current = false;
        setInFlight(false);
        setResuming(false);
      }
    },
    [applyResult, startAttempt],
  );

  useEffect(() => {
    if (!hydrated) return;
    if (resumedRef.current) return;
    resumedRef.current = true;

    const stuck = transactions.find((t) => t.status === "processing");
    if (stuck) {
      void resumeAttempt(stuck);
      return;
    }

    if (typeof window === "undefined") return;
    const fromUrl = new URL(window.location.href).searchParams.get("tx");
    if (!fromUrl) return;

    const known = transactions.find((t) => t.id === fromUrl);
    if (known) {
      restoreFromTransaction(known);
      return;
    }

    void resumeAttempt({
      id: fromUrl,
      amount: 0,
      currency: "USD",
      status: "processing",
      cardLast4: "",
      cardType: "unknown",
      cardholderName: "",
      attempts: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }, [hydrated, transactions, resumeAttempt, restoreFromTransaction]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const currentParam = url.searchParams.get("tx");
    if (transactionId) {
      if (currentParam !== transactionId) {
        url.searchParams.set("tx", transactionId);
        window.history.replaceState(null, "", url.toString());
      }
    } else if (currentParam) {
      url.searchParams.delete("tx");
      const next = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, "", next);
    }
  }, [transactionId]);

  const submit = useCallback(
    async (values: PaymentFormValues) => {
      if (inFlightRef.current) return null;
      const txId = transactionId ?? generateTransactionId();
      return runAttempt(values, txId, 1);
    },
    [runAttempt, transactionId],
  );

  const retry = useCallback(
    async (values: PaymentFormValues) => {
      if (!transactionId || !current) return null;
      if (current.attempts >= MAX_RETRIES) return null;
      const nextAttempt = current.attempts + 1;
      return runAttempt(values, transactionId, nextAttempt);
    },
    [current, runAttempt, transactionId],
  );

  const startNewTransaction = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    resetCurrent();
  }, [resetCurrent]);

  const status: PaymentStatus = current?.status ?? "idle";

  return {
    submit,
    retry,
    startNewTransaction,
    attempts: current?.attempts ?? 0,
    maxAttempts: MAX_RETRIES,
    status,
    inFlight,
    failureReason: current?.failureReason,
    authCode: current?.authCode,
    errorMessage: current?.errorMessage,
    transactionId,
    resuming,
  };
}
