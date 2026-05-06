"use client";

import { CardType } from "../types/payment";

interface CardBadgeProps {
  type: CardType;
  size?: "sm" | "md";
  tone?: "auto" | "ink";
}

const LABELS: Record<CardType, string> = {
  visa: "VISA",
  mastercard: "Mastercard",
  amex: "AMEX",
  unknown: "Card",
};

const AUTO_COLORS: Record<CardType, string> = {
  visa: "bg-[#1A1F71] text-white",
  mastercard: "bg-white text-ink ring-1 ring-ink/10",
  amex: "bg-[#1F72CD] text-white",
  unknown: "bg-canvas-deeper text-ink/70",
};

const INK_COLORS: Record<CardType, string> = {
  visa: "bg-ink text-canvas",
  mastercard: "bg-ink text-canvas",
  amex: "bg-ink text-canvas",
  unknown: "bg-canvas-deeper text-slate",
};

export function CardBadge({
  type,
  size = "md",
  tone = "auto",
}: CardBadgeProps) {
  const sizeClass =
    size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";
  const colors = tone === "ink" ? INK_COLORS[type] : AUTO_COLORS[type];
  return (
    <span
      role="img"
      aria-label={`${LABELS[type]} card`}
      className={`inline-flex items-center justify-center rounded-pill font-semibold tracking-[0.04em] uppercase ${colors} ${sizeClass}`}
    >
      {LABELS[type]}
    </span>
  );
}
