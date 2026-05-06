"use client";

import { useEffect, useRef } from "react";
import { PaymentStatus, Currency } from "../types/payment";
import { formatAmount } from "../utils/format";
import { Button } from "./ui/button";

interface StatusScreenProps {
  status: Exclude<PaymentStatus, "idle">;
  amount: number;
  currency: Currency;
  attempts: number;
  maxAttempts: number;
  failureReason?: string;
  authCode?: string;
  errorMessage?: string;
  resuming?: boolean;
  onRetry: () => void;
  onStartNew: () => void;
  onDownloadReceipt?: () => void;
}

const TITLES: Record<Exclude<PaymentStatus, "idle">, string> = {
  processing: "Processing payment",
  success: "Payment successful",
  failed: "Payment failed",
  timeout: "Request timed out",
};

const DESCRIPTIONS: Record<Exclude<PaymentStatus, "idle">, string> = {
  processing:
    "Please wait while we contact your bank. Do not close this window.",
  success: "Your payment was authorised and processed successfully.",
  failed: "We could not complete the payment.",
  timeout: "We did not get a response in time. Your card has not been charged.",
};

const RESUME_DESCRIPTION =
  "Picking up where you left off. We are checking the status of your previous attempt.";

export function StatusScreen({
  status,
  amount,
  currency,
  attempts,
  maxAttempts,
  failureReason,
  authCode,
  errorMessage,
  resuming = false,
  onRetry,
  onStartNew,
  onDownloadReceipt,
}: StatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [status]);

  const canRetry =
    (status === "failed" || status === "timeout") && attempts < maxAttempts;
  const exhausted =
    (status === "failed" || status === "timeout") && attempts >= maxAttempts;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-6 rounded-card bg-canvas-lifted p-8 text-center"
    >
      <StatusIcon status={status} />
      <div className="flex flex-col gap-2">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl text-ink outline-none"
        >
          {resuming && status === "processing"
            ? "Resuming payment"
            : TITLES[status]}
        </h2>
        <p className="max-w-xs text-sm text-slate">
          {resuming && status === "processing"
            ? RESUME_DESCRIPTION
            : DESCRIPTIONS[status]}
        </p>
      </div>

      <dl className="w-full rounded-chip border border-ink/10 bg-canvas px-5 py-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate">Amount</dt>
          <dd className="font-semibold text-ink">
            {formatAmount(amount, currency)}
          </dd>
        </div>
        {status === "success" && authCode ? (
          <div className="mt-2 flex justify-between">
            <dt className="text-slate">Auth code</dt>
            <dd className="font-mono font-medium text-ink">{authCode}</dd>
          </div>
        ) : null}
        {failureReason && status !== "success" ? (
          <div className="mt-2 flex justify-between">
            <dt className="text-slate">Reason</dt>
            <dd className="font-medium text-signal">{failureReason}</dd>
          </div>
        ) : null}
        {errorMessage ? (
          <p className="mt-3 text-left text-xs text-signal">{errorMessage}</p>
        ) : null}
      </dl>

      {status !== "processing" && status !== "success" ? (
        <p className="eyebrow">
          Attempt {Math.min(attempts, maxAttempts)} of {maxAttempts}
        </p>
      ) : null}

      <div className="flex w-full flex-col gap-2 sm:flex-row">
        {status === "success" ? (
          <>
            <Button fullWidth size="lg" onClick={onStartNew}>
              Start a new payment
            </Button>
            {onDownloadReceipt ? (
              <Button
                fullWidth
                size="lg"
                variant="secondary"
                onClick={onDownloadReceipt}
              >
                Download receipt
              </Button>
            ) : null}
          </>
        ) : null}
        {canRetry ? (
          <Button fullWidth size="lg" onClick={onRetry}>
            Retry payment
          </Button>
        ) : null}
        {status === "failed" || status === "timeout" ? (
          <Button fullWidth size="lg" variant="secondary" onClick={onStartNew}>
            {exhausted ? "Start a new payment" : "Cancel"}
          </Button>
        ) : null}
      </div>
      {exhausted ? (
        <p className="text-xs text-signal">
          Maximum retry attempts reached. Please use a different card or contact
          your bank.
        </p>
      ) : null}
    </div>
  );
}

function StatusIcon({ status }: { status: Exclude<PaymentStatus, "idle"> }) {
  if (status === "processing") {
    return (
      <div
        aria-hidden
        className="h-14 w-14 animate-spin rounded-pill border-[3px] border-ink/10 border-t-ink"
      />
    );
  }
  if (status === "success") {
    return (
      <div
        aria-hidden
        className="flex h-14 w-14 items-center justify-center rounded-pill bg-ink text-canvas"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-7 w-7"
          stroke="currentColor"
          strokeWidth={2.4}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
    );
  }
  return (
    <div
      aria-hidden
      className="flex h-14 w-14 items-center justify-center rounded-pill bg-signal text-white"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-7 w-7"
        stroke="currentColor"
        strokeWidth={2.4}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </div>
  );
}
