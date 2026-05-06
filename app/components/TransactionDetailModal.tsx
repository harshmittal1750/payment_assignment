"use client";

import { useEffect, useRef } from "react";
import { Transaction } from "../types/payment";
import { formatAmount, formatTimestamp } from "../utils/format";
import { downloadReceipt } from "../utils/receipt";
import { CardBadge } from "./CardBadge";
import { Button } from "./ui/button";

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export function TransactionDetailModal({
  transaction,
  onClose,
}: TransactionDetailModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!transaction) return;
    closeRef.current?.focus();
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [transaction, onClose]);

  if (!transaction) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-detail-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-card bg-canvas-lifted p-7 shadow-halo"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="eyebrow">Transaction</span>
            <h2 id="tx-detail-title" className="text-xl text-ink">
              Details
            </h2>
            <p className="font-mono text-[11px] text-slate">{transaction.id}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close transaction details"
            className="flex h-10 w-10 items-center justify-center rounded-pill border border-ink/15 bg-white text-ink transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <dl className="mt-6 flex flex-col gap-3 text-sm">
          <Row
            label="Status"
            value={<StatusPill status={transaction.status} />}
          />
          <Row
            label="Amount"
            value={
              <span className="font-semibold">
                {formatAmount(transaction.amount, transaction.currency)}
              </span>
            }
          />
          <Row label="Cardholder" value={transaction.cardholderName} />
          <Row
            label="Card"
            value={
              <span className="flex items-center gap-2">
                <CardBadge type={transaction.cardType} size="sm" />
                <span>•••• {transaction.cardLast4}</span>
              </span>
            }
          />
          <Row label="Attempts" value={`${transaction.attempts}`} />
          <Row label="Created" value={formatTimestamp(transaction.createdAt)} />
          <Row label="Updated" value={formatTimestamp(transaction.updatedAt)} />
          {transaction.authCode ? (
            <Row
              label="Auth code"
              value={<span className="font-mono">{transaction.authCode}</span>}
            />
          ) : null}
          {transaction.failureReason ? (
            <Row
              label="Failure reason"
              value={
                <span className="text-signal">{transaction.failureReason}</span>
              }
            />
          ) : null}
        </dl>

        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-end">
          {transaction.status === "success" ? (
            <Button onClick={() => downloadReceipt(transaction)}>
              Download receipt
            </Button>
          ) : null}
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink/8 pb-3 last:border-b-0 last:pb-0">
      <dt className="text-[11px] uppercase tracking-[0.04em] text-slate">
        {label}
      </dt>
      <dd className="text-right text-sm text-ink">{value}</dd>
    </div>
  );
}

function StatusPill({ status }: { status: Transaction["status"] }) {
  const styles: Record<Transaction["status"], string> = {
    idle: "bg-canvas-deeper text-ink/70",
    processing: "bg-amber-100 text-amber-800",
    success: "bg-ink text-canvas",
    failed: "bg-signal/10 text-signal",
    timeout: "bg-clay/10 text-clay",
  };
  const labels: Record<Transaction["status"], string> = {
    idle: "Idle",
    processing: "Processing",
    success: "Success",
    failed: "Failed",
    timeout: "Timeout",
  };
  return (
    <span
      className={`rounded-pill px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
