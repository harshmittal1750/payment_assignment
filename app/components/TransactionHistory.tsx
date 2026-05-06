"use client";

import { Transaction, PaymentStatus } from "../types/payment";
import {
  shortenTransactionId,
  formatTimestamp,
  formatAmount,
} from "../utils/format";
import { CardBadge } from "./CardBadge";

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelect: (transaction: Transaction) => void;
}

const STATUS_LABEL: Record<PaymentStatus, string> = {
  idle: "Idle",
  processing: "Processing",
  success: "Success",
  failed: "Failed",
  timeout: "Timeout",
};

const STATUS_STYLES: Record<PaymentStatus, string> = {
  idle: "bg-canvas-deeper text-ink/70",
  processing: "bg-amber-100 text-amber-800",
  success: "bg-ink text-canvas",
  failed: "bg-signal/10 text-signal",
  timeout: "bg-clay/10 text-clay",
};

export function TransactionHistory({
  transactions,
  onSelect,
}: TransactionHistoryProps) {
  return (
    <section
      aria-labelledby="history-heading"
      className="flex flex-col gap-4 rounded-card max-h-120 overflow-y-auto bg-canvas-lifted p-6"
    >
      <div className="flex items-center justify-between">
        <span className="eyebrow" id="history-heading">
          Transaction history
        </span>
        <span className="text-xs text-slate">
          {transactions.length}{" "}
          {transactions.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      {transactions.length === 0 ? (
        <p className="rounded-chip border border-dashed border-ink/15 bg-canvas px-5 py-8 text-center text-sm text-slate">
          No transactions yet. Your payment attempts will appear here.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {transactions.map((tx) => (
            <li key={tx.id}>
              <button
                type="button"
                onClick={() => onSelect(tx)}
                className="flex w-full items-center justify-between gap-3 rounded-chip border border-ink/10 bg-canvas px-4 py-3 text-left transition-colors hover:border-ink/40 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <CardBadge type={tx.cardType} size="sm" />
                    <span className="truncate font-mono text-xs text-slate">
                      {shortenTransactionId(tx.id)}
                    </span>
                  </div>
                  <span className="text-xs text-slate">
                    •••• {tx.cardLast4 || "----"} ·{" "}
                    {formatTimestamp(tx.updatedAt)}
                  </span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold text-ink">
                    {formatAmount(tx.amount, tx.currency)}
                  </span>
                  <span
                    className={`rounded-pill px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] ${STATUS_STYLES[tx.status]}`}
                  >
                    {STATUS_LABEL[tx.status]}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
