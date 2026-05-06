"use client";

import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "signal";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  fullWidth?: boolean;
  size?: "md" | "lg";
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-ink text-canvas border border-ink hover:bg-ink-soft disabled:bg-dust disabled:text-slate disabled:border-dust",
  secondary:
    "bg-canvas-lifted text-ink border border-ink/80 hover:bg-white disabled:text-slate disabled:border-ink/30",
  ghost:
    "bg-transparent text-ink hover:bg-ink/5 border border-transparent",
  signal:
    "bg-signal text-white border border-signal hover:bg-clay disabled:bg-dust disabled:text-slate disabled:border-dust",
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps["size"]>, string> = {
  md: "px-6 py-2 text-sm",
  lg: "px-8 py-3.5 text-[15px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    loading = false,
    fullWidth = false,
    size = "md",
    disabled,
    children,
    className = "",
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={rest.type ?? "button"}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-button font-medium tracking-[-0.02em] transition-colors disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden
          className="h-4 w-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
        />
      ) : null}
      <span>{children}</span>
    </button>
  );
});
