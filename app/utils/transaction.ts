import {
  PaymentFormValues,
  PaymentPayload,
  Transaction,
} from "../types/payment";
import { parseAmount } from "./amount";
import { detectCardType, getCardLast4, stripNonDigits } from "./card";

export const MAX_RETRIES = 3;

export function generateTransactionId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function buildPayload(
  values: PaymentFormValues,
  transactionId: string,
  attempt: number,
): PaymentPayload {
  const cardNumber = stripNonDigits(values.cardNumber);
  return {
    transactionId,
    attempt,
    cardholderName: values.cardholderName.trim(),
    cardNumber,
    expiry: values.expiry,
    cvv: values.cvv,
    amount: parseAmount(values.amount),
    currency: values.currency,
    cardType: detectCardType(cardNumber),
  };
}

export function buildPendingTransaction(
  payload: PaymentPayload,
  now: string,
): Transaction {
  return {
    id: payload.transactionId,
    amount: payload.amount,
    currency: payload.currency,
    status: "processing",
    cardLast4: getCardLast4(payload.cardNumber),
    cardType: payload.cardType,
    cardholderName: payload.cardholderName,
    attempts: payload.attempt,
    createdAt: now,
    updatedAt: now,
  };
}
