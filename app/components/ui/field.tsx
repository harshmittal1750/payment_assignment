"use client";

import { forwardRef, useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, hint, trailing, className = "", ...rest },
  ref,
) {
  const baseId = useId();
  const inputId = `${baseId}-input`;
  const errorId = `${baseId}-error`;
  const hintId = `${baseId}-hint`;

  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className="text-[13px] font-medium tracking-tight text-ink"
      >
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={`w-full rounded-chip bg-canvas-lifted px-5 py-3 text-base text-ink outline-none transition-colors placeholder:text-dust focus:bg-white ${
            error
              ? "border border-signal/70 focus:border-signal"
              : "border border-ink/15 focus:border-ink/70"
          } ${trailing ? "pr-12" : ""} ${className}`}
          {...rest}
        />
        {trailing ? (
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            {trailing}
          </div>
        ) : null}
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="pl-1 text-xs font-medium text-signal"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="pl-1 text-xs text-slate">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
