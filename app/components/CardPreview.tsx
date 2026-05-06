"use client";

import { CardType } from "../types/payment";
import { detectCardType, maskCardNumber } from "../utils/card";
import { CardBadge } from "./CardBadge";

interface CardPreviewProps {
  cardNumber: string;
  cardholderName: string;
  expiry: string;
}

const SURFACE: Record<CardType, string> = {
  visa: "bg-ink text-canvas",
  mastercard: "bg-ink text-canvas",
  amex: "bg-ink text-canvas",
  unknown: "bg-ink text-canvas",
};

export function CardPreview({
  cardNumber,
  cardholderName,
  expiry,
}: CardPreviewProps) {
  const type = detectCardType(cardNumber);
  const masked = maskCardNumber(cardNumber, type);
  const name = cardholderName.trim() || "Cardholder name";
  const exp = expiry || "MM/YY";

  return (
    <div
      aria-label="Card preview"
      className={`relative aspect-[1.586/1] w-full overflow-hidden rounded-card p-6 shadow-halo sm:p-7 ${SURFACE[type]}`}
    >
      <div
        aria-hidden
        className="absolute -right-20 -top-24 h-64 w-64 rounded-pill bg-signal-light/25 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-24 -left-16 h-72 w-72 rounded-pill bg-canvas/10 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute right-6 top-6 h-3 w-3 rounded-pill bg-signal-light shadow-[0_0_24px_rgba(243,115,56,0.6)]"
      />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-canvas/60">Payment card</span>
            <div
              aria-hidden
              className="h-8 w-11 rounded-md bg-gradient-to-br from-amber-200 to-amber-500 shadow-inner"
            />
          </div>
          <CardBadge type={type} />
        </div>

        <div className="font-mono text-lg tracking-[0.2em] sm:text-xl">
          {masked}
        </div>

        <div className="flex items-end justify-between text-xs sm:text-sm">
          <div className="min-w-0 max-w-[60%]">
            <div className="text-[10px] uppercase tracking-[0.2em] text-canvas/60">
              Cardholder
            </div>
            <div className="mt-1 truncate font-medium uppercase tracking-[0.05em]">
              {name}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.2em] text-canvas/60">
              Expires
            </div>
            <div className="mt-1 font-medium tracking-[0.08em]">{exp}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
