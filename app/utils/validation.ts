import {
  detectCardType,
  getCvvLength,
  isCardNumberComplete,
  luhnCheck,
  stripNonDigits,
} from "./card";
import { MAX_AMOUNT, MIN_AMOUNT, parseAmount } from "./amount";
import { isExpiryComplete, isExpiryValid } from "./expiry";
import {
  PaymentFormErrors,
  PaymentFormField,
  PaymentFormValues,
} from "../types/payment";

const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]{1,49}$/;

export function validateCardholderName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Cardholder name is required";
  if (trimmed.length < 2) return "Name is too short";
  if (!NAME_PATTERN.test(trimmed))
    return "Use letters, spaces, hyphens, or apostrophes";
  return undefined;
}

export function validateCardNumber(value: string): string | undefined {
  const digits = stripNonDigits(value);
  if (!digits) return "Card number is required";
  const type = detectCardType(digits);
  if (type === "unknown") return "Unsupported card type";
  if (!isCardNumberComplete(digits, type)) {
    return type === "amex"
      ? "Amex card number must be 15 digits"
      : "Card number must be 16 digits";
  }
  if (!luhnCheck(digits)) return "Card number is invalid";
  return undefined;
}

export function validateExpiry(value: string): string | undefined {
  if (!value) return "Expiry is required";
  if (!isExpiryComplete(value)) return "Use MM/YY format";
  if (!isExpiryValid(value)) return "Card is expired or invalid";
  return undefined;
}

export function validateCvv(
  value: string,
  cardNumber: string,
): string | undefined {
  const digits = stripNonDigits(value);
  if (!digits) return "CVV is required";
  const type = detectCardType(cardNumber);
  const expected = getCvvLength(type);
  if (digits.length !== expected) return `CVV must be ${expected} digits`;
  return undefined;
}

export function validateAmount(value: string): string | undefined {
  if (!value.trim()) return "Amount is required";
  const num = parseAmount(value);
  if (Number.isNaN(num)) return "Enter a valid number";
  if (num < MIN_AMOUNT) return `Minimum amount is ${MIN_AMOUNT}`;
  if (num > MAX_AMOUNT)
    return `Maximum amount is ${MAX_AMOUNT.toLocaleString()}`;
  return undefined;
}

export function validateField(
  field: PaymentFormField,
  values: PaymentFormValues,
): string | undefined {
  switch (field) {
    case "cardholderName":
      return validateCardholderName(values.cardholderName);
    case "cardNumber":
      return validateCardNumber(values.cardNumber);
    case "expiry":
      return validateExpiry(values.expiry);
    case "cvv":
      return validateCvv(values.cvv, values.cardNumber);
    case "amount":
      return validateAmount(values.amount);
    case "currency":
      return values.currency === "INR" || values.currency === "USD"
        ? undefined
        : "Select a currency";
    default:
      return undefined;
  }
}

export function validateAll(values: PaymentFormValues): PaymentFormErrors {
  const errors: PaymentFormErrors = {};
  (Object.keys(values) as PaymentFormField[]).forEach((field) => {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  });
  return errors;
}

export function isFormValid(
  errors: PaymentFormErrors,
  values: PaymentFormValues,
): boolean {
  if (Object.values(errors).some((e) => e)) return false;
  return (
    Boolean(values.cardholderName.trim()) &&
    Boolean(values.cardNumber.trim()) &&
    Boolean(values.expiry.trim()) &&
    Boolean(values.cvv.trim()) &&
    Boolean(values.amount.trim())
  );
}
