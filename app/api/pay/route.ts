import {
  PaymentApiResponse,
  PaymentFailureReason,
  PaymentPayload,
} from "@/app/types/payment";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FAILURE_REASONS: PaymentFailureReason[] = [
  "Insufficient funds",
  "Card declined",
  "Bank network unavailable",
  "Suspected fraud",
  "Issuer error",
];

const SUCCESS_THRESHOLD = 0.6;
const FAILURE_THRESHOLD = 0.85;
const TIMEOUT_DELAY_MS = 8000;
const PROCESSING_DELAY_MS = 800;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface CacheEntry {
  response: PaymentApiResponse;
  expiresAt: number;
}

const globalScope = globalThis as typeof globalThis & {
  __payCache?: Map<string, CacheEntry>;
  __payPending?: Map<string, Promise<PaymentApiResponse>>;
};

const cache = (globalScope.__payCache ??= new Map<string, CacheEntry>());
const pending = (globalScope.__payPending ??= new Map<
  string,
  Promise<PaymentApiResponse>
>());

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isPaymentPayload(value: unknown): value is PaymentPayload {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.transactionId === "string" &&
    typeof v.attempt === "number" &&
    typeof v.cardholderName === "string" &&
    typeof v.cardNumber === "string" &&
    typeof v.expiry === "string" &&
    typeof v.cvv === "string" &&
    typeof v.amount === "number" &&
    typeof v.currency === "string"
  );
}

function pickOutcome(): "success" | "failed" | "timeout" {
  const roll = Math.random();
  if (roll < SUCCESS_THRESHOLD) return "success";
  if (roll < FAILURE_THRESHOLD) return "failed";
  return "timeout";
}

function pickFailureReason(): PaymentFailureReason {
  const idx = Math.floor(Math.random() * FAILURE_REASONS.length);
  return FAILURE_REASONS[idx];
}

function generateAuthCode(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

function pruneExpired(): void {
  const now = Date.now();
  for (const [key, entry] of cache.entries()) {
    if (entry.expiresAt < now) cache.delete(key);
  }
}

function storeResult(
  transactionId: string,
  response: PaymentApiResponse,
): void {
  cache.set(transactionId, {
    response,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

async function processPayment(
  transactionId: string,
): Promise<PaymentApiResponse> {
  const outcome = pickOutcome();
  const baseDelay =
    outcome === "timeout" ? TIMEOUT_DELAY_MS : PROCESSING_DELAY_MS;
  await delay(baseDelay);
  const processedAt = new Date().toISOString();

  if (outcome === "success") {
    return {
      status: "success",
      transactionId,
      authCode: generateAuthCode(),
      processedAt,
    };
  }

  if (outcome === "failed") {
    return {
      status: "failed",
      transactionId,
      reason: pickFailureReason(),
      processedAt,
    };
  }

  return {
    status: "failed",
    transactionId,
    reason: "Bank network unavailable",
    processedAt,
  };
}

export async function POST(request: NextRequest): Promise<Response> {
  pruneExpired();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!isPaymentPayload(body)) {
    return Response.json(
      { error: "Malformed payment payload" },
      { status: 400 },
    );
  }

  const idempotencyKey =
    request.headers.get("Idempotency-Key") ?? body.transactionId;
  if (idempotencyKey !== body.transactionId) {
    return Response.json(
      { error: "Idempotency-Key must match transactionId" },
      { status: 400 },
    );
  }

  const cached = cache.get(body.transactionId);
  if (cached) {
    return Response.json(cached.response, {
      status: 200,
      headers: { "Idempotent-Replayed": "true" },
    });
  }

  const inFlight = pending.get(body.transactionId);
  if (inFlight) {
    const result = await inFlight;
    return Response.json(result, {
      status: 200,
      headers: { "Idempotent-Replayed": "in-flight" },
    });
  }

  const work = (async () => {
    try {
      const result = await processPayment(body.transactionId);
      storeResult(body.transactionId, result);
      return result;
    } finally {
      pending.delete(body.transactionId);
    }
  })();

  pending.set(body.transactionId, work);
  const result = await work;
  return Response.json(result, { status: 200 });
}

export async function GET(request: NextRequest): Promise<Response> {
  pruneExpired();
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return Response.json({ error: "Missing id parameter" }, { status: 400 });
  }

  const cached = cache.get(id);
  if (cached) {
    return Response.json(cached.response, {
      status: 200,
      headers: { "Idempotent-Replayed": "true" },
    });
  }

  const inFlight = pending.get(id);
  if (inFlight) {
    const result = await inFlight;
    return Response.json(result, {
      status: 200,
      headers: { "Idempotent-Replayed": "in-flight" },
    });
  }

  return Response.json(
    { error: "No record for this transactionId" },
    { status: 404 },
  );
}
