"use client";

import Link from "next/link";

export function AppNav() {
  return (
    <nav
      aria-label="Primary"
      className="sticky top-4 z-40 mx-auto mt-4 flex w-[min(96%,1100px)] items-center justify-between gap-4 rounded-pill bg-canvas-lifted/95 px-5 py-2.5 shadow-halo-soft backdrop-blur"
    >
      <Link href="/" className="flex items-center gap-2.5 text-ink">
        <BrandMark />
        <span className="text-sm font-semibold tracking-[-0.02em]">Pay</span>
      </Link>
      <div className="hidden items-center gap-8 text-sm text-ink sm:flex">
        <a
          href="#payment"
          className="font-medium tracking-[-0.02em] hover:text-ink-soft"
        >
          Pay
        </a>
        <a
          href="#history"
          className="font-medium tracking-[-0.02em] hover:text-ink-soft"
        >
          History
        </a>
        <a
          href="#test-cards"
          className="font-medium tracking-[-0.02em] hover:text-ink-soft"
        >
          Test cards
        </a>
      </div>
      <span className="hidden items-center gap-2 rounded-pill border border-ink/10 bg-canvas px-3 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-slate sm:inline-flex">
        <span
          className="h-1.5 w-1.5 rounded-pill bg-signal-light"
          aria-hidden
        />
        Sandbox
      </span>
    </nav>
  );
}

function BrandMark() {
  return (
    <span aria-hidden className="relative flex h-7 w-12 items-center">
      <span className="absolute left-0 h-7 w-7 rounded-pill bg-ink" />
      <span className="absolute left-5 h-7 w-7 rounded-pill bg-signal-light mix-blend-multiply" />
    </span>
  );
}
