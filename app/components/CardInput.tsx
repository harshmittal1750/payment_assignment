"use client";

import { detectCardType } from "../utils/card";
import { CardBadge } from "./CardBadge";
import { Field } from "./ui/field";

interface CardInputProps {
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function CardInput({ value, error, onChange, onBlur }: CardInputProps) {
  const type = detectCardType(value);
  return (
    <Field
      label="Card number"
      placeholder="1234 5678 9012 3456"
      autoComplete="cc-number"
      inputMode="numeric"
      name="cc-number"
      maxLength={19}
      value={value}
      error={error}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      trailing={type !== "unknown" ? <CardBadge type={type} size="sm" /> : null}
    />
  );
}
