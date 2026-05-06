"use client";

import {
  TestCard,
  TEST_DATA_REFERENCE_URL,
  TEST_CARDS,
} from "../utils/testCards";
import { CardBadge } from "./CardBadge";

interface TestCardsPanelProps {
  onUseCard: (card: TestCard) => void;
}

export function TestCardsPanel({ onUseCard }: TestCardsPanelProps) {
  return (
    <section
      aria-labelledby="test-cards-heading"
      className="flex flex-col gap-4 rounded-card bg-canvas-lifted p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="eyebrow" id="test-cards-heading">
          Test cards
        </span>
        <a
          href={TEST_DATA_REFERENCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-link hover:underline"
        >
          Mastercard test data
          <svg
            aria-hidden
            viewBox="0 0 12 12"
            className="h-3 w-3"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 9L9 3M5 3h4v4"
            />
          </svg>
        </a>
      </div>
      <p className="text-xs text-slate">
        Sandbox-only PANs. The mock gateway always randomises the outcome.
      </p>
      <ul className="flex flex-col gap-2">
        {TEST_CARDS.map((card) => (
          <li key={card.number}>
            <button
              type="button"
              onClick={() => onUseCard(card)}
              className="flex w-full items-center justify-between gap-3 rounded-chip border border-ink/10 bg-canvas px-4 py-3 text-left transition-colors hover:border-ink/40 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <CardBadge type={card.type} size="sm" />
                  <span className="font-mono text-sm text-ink">
                    {card.number}
                  </span>
                </div>
                <span className="text-xs text-slate">
                  Exp {card.expiry} · CVV {card.cvv}
                </span>
              </div>
              <span className="rounded-pill border border-ink/80 bg-canvas-lifted px-3 py-1 text-[11px] font-medium text-ink">
                Use
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
