import {
  PaymentApiResponse,
  PaymentPayload,
  PaymentResult,
} from "../types/payment";

export const PAYMENT_TIMEOUT_MS = 6000;
export const RESUME_TIMEOUT_MS = 12000;

export async function submitPayment(
  payload: PaymentPayload,
  signal: AbortSignal,
): Promise<PaymentResult> {
  try {
    const response = await fetch("/api/pay", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": payload.transactionId,
      },
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      return {
        kind: "network-error",
        message: "Gateway returned an unexpected response.",
      };
    }

    const data = (await response.json()) as PaymentApiResponse;
    if (data.status === "success") return { kind: "success", data };
    return { kind: "failed", data };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return { kind: "timeout" };
    }
    if (error instanceof TypeError) {
      return {
        kind: "network-error",
        message: "Network error. Please check your connection and try again.",
      };
    }
    return {
      kind: "network-error",
      message: "Something went wrong. Please try again.",
    };
  }
}

export function createPaymentSignal(timeoutMs: number = PAYMENT_TIMEOUT_MS): {
  signal: AbortSignal;
  timeoutId: ReturnType<typeof setTimeout>;
  controller: AbortController;
} {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, timeoutId, controller };
}

export async function resumePayment(
  transactionId: string,
  signal: AbortSignal,
): Promise<PaymentResult> {
  try {
    const response = await fetch(
      `/api/pay?id=${encodeURIComponent(transactionId)}`,
      {
        method: "GET",
        headers: { "Idempotency-Key": transactionId },
        signal,
      },
    );

    if (response.status === 404) {
      return { kind: "timeout" };
    }

    if (!response.ok) {
      return {
        kind: "network-error",
        message: "Could not resume the previous transaction.",
      };
    }

    const data = (await response.json()) as PaymentApiResponse;
    if (data.status === "success") return { kind: "success", data };
    return { kind: "failed", data };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return { kind: "timeout" };
    }
    if (error instanceof TypeError) {
      return {
        kind: "network-error",
        message: "Network error while resuming the previous transaction.",
      };
    }
    return {
      kind: "network-error",
      message: "Something went wrong while resuming.",
    };
  }
}
