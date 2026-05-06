export function formatAmountInput(value: string): string {
  let cleaned = value.replace(/[^\d.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot !== -1) {
    const before = cleaned.slice(0, firstDot + 1);
    const after = cleaned.slice(firstDot + 1).replace(/\./g, "");
    cleaned = `${before}${after}`;
  }
  const [intPart, decPart] = cleaned.split(".");
  if (decPart === undefined) return intPart;
  return `${intPart}.${decPart.slice(0, 2)}`;
}

export function parseAmount(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) return Number.NaN;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : Number.NaN;
}

export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = 1_000_000;
