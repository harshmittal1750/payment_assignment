export type CardType = "visa" | "mastercard" | "amex" | "unknown";

export type Currency = "INR" | "USD";

export type PaymentStatus =
  | "idle"
  | "processing"
  | "success"
  | "failed"
  | "timeout";

export type PaymentFailureReason =
  | "Insufficient funds"
  | "Card declined"
  | "Bank network unavailable"
  | "Suspected fraud"
  | "Issuer error";

export interface PaymentPayload {
  transactionId: string;
  attempt: number;
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
  cardType: CardType;
}

export interface PaymentSuccessResponse {
  status: "success";
  transactionId: string;
  authCode: string;
  processedAt: string;
}

export interface PaymentFailureResponse {
  status: "failed";
  transactionId: string;
  reason: PaymentFailureReason;
  processedAt: string;
}

export type PaymentApiResponse =
  | PaymentSuccessResponse
  | PaymentFailureResponse;

export interface PaymentError {
  kind: "network" | "timeout" | "server" | "unknown";
  message: string;
}

export type PaymentResult =
  | { kind: "success"; data: PaymentSuccessResponse }
  | { kind: "failed"; data: PaymentFailureResponse }
  | { kind: "timeout" }
  | { kind: "network-error"; message: string };

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  cardLast4: string;
  cardType: CardType;
  cardholderName: string;
  attempts: number;
  createdAt: string;
  updatedAt: string;
  failureReason?: string;
  authCode?: string;
}

export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export type PaymentFormField = keyof PaymentFormValues;

export type PaymentFormErrors = Partial<Record<PaymentFormField, string>>;

export type PaymentFormTouched = Partial<Record<PaymentFormField, boolean>>;
