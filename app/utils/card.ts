import { CardType } from "../types/payment";

const VISA_PREFIX = /^4/;
const MASTERCARD_PREFIX = /^(5[1-5]|2[2-7])/;
const AMEX_PREFIX = /^3[47]/;

export function detectCardType(rawNumber: string): CardType {
  const digits = stripNonDigits(rawNumber);
  if (digits.length === 0) return "unknown";
  if (AMEX_PREFIX.test(digits)) return "amex";
  if (VISA_PREFIX.test(digits)) return "visa";
  if (MASTERCARD_PREFIX.test(digits)) return "mastercard";
  return "unknown";
}

export function stripNonDigits(value: string): string {
  return value.replace(/\D+/g, "");
}

export function getCardMaxDigits(type: CardType): number {
  return type === "amex" ? 15 : 16;
}

export function getCvvLength(type: CardType): number {
  return type === "amex" ? 4 : 3;
}

export function formatCardNumber(value: string, type?: CardType): string {
  const digits = stripNonDigits(value);
  const cardType = type ?? detectCardType(digits);
  const max = getCardMaxDigits(cardType);
  const trimmed = digits.slice(0, max);

  if (cardType === "amex") {
    const part1 = trimmed.slice(0, 4);
    const part2 = trimmed.slice(4, 10);
    const part3 = trimmed.slice(10, 15);
    return [part1, part2, part3].filter(Boolean).join(" ");
  }

  return trimmed.replace(/(.{4})/g, "$1 ").trim();
}

export function getCardLast4(rawNumber: string): string {
  const digits = stripNonDigits(rawNumber);
  return digits.slice(-4);
}

export function maskCardNumber(rawNumber: string, type: CardType): string {
  const digits = stripNonDigits(rawNumber);
  const max = getCardMaxDigits(type);
  const padded = digits.padEnd(max, "•");
  if (type === "amex") {
    return `${padded.slice(0, 4)} ${padded.slice(4, 10)} ${padded.slice(10, 15)}`;
  }
  return padded.replace(/(.{4})/g, "$1 ").trim();
}

export function luhnCheck(rawNumber: string): boolean {
  const digits = stripNonDigits(rawNumber);
  if (digits.length < 13) return false;

  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function isCardNumberComplete(
  rawNumber: string,
  type: CardType,
): boolean {
  const digits = stripNonDigits(rawNumber);
  return digits.length === getCardMaxDigits(type);
}
