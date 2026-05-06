"use client";

import { useId } from "react";
import type { Currency } from "../types/payment";

interface AmountInputProps {
  amount: string;
  currency: Currency;
  error?: string;
  onAmountChange: (value: string) => void;
  onCurrencyChange: (currency: Currency) => void;
  onBlur: () => void;
}

const CURRENCY_OPTIONS: Currency[] = ["INR", "USD"];

export function AmountInput({
  amount,
  currency,
  error,
  onAmountChange,
  onCurrencyChange,
  onBlur,
}: AmountInputProps) {
  const baseId = useId();
  const amountId = `${baseId}-amount`;
  const currencyId = `${baseId}-currency`;
  const errorId = `${baseId}-error`;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={amountId}
          className="text-[13px] font-medium tracking-tight text-ink"
        >
          Amount
        </label>
        <label htmlFor={currencyId} className="sr-only">
          Currency
        </label>
      </div>
      <div
        className={`flex items-stretch overflow-hidden rounded-chip bg-canvas-lifted transition-colors focus-within:bg-white ${
          error
            ? "border border-signal/70"
            : "border border-ink/15 focus-within:border-ink/70"
        }`}
      >
        <div className="relative flex items-center border-r border-ink/10 bg-canvas pr-1.5 pl-4">
          <select
            id={currencyId}
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as Currency)}
            className="appearance-none bg-transparent pr-6 text-sm font-medium text-ink outline-none"
            aria-label="Currency"
          >
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <svg
            aria-hidden
            viewBox="0 0 12 12"
            className="pointer-events-none absolute right-2 h-3 w-3 text-ink"
          >
            <path
              d="M3 4.5l3 3 3-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <input
          id={amountId}
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className="w-full bg-transparent px-4 py-3 text-base text-ink outline-none placeholder:text-dust"
        />
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="pl-1 text-xs font-medium text-signal"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
