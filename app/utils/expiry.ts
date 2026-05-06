export function formatExpiry(value: string): string {
  const digits = value.replace(/\D+/g, "").slice(0, 4);
  if (digits.length === 0) return "";
  if (digits.length === 1) {
    return Number(digits) > 1 ? `0${digits}/` : digits;
  }
  const month = digits.slice(0, 2);
  const rest = digits.slice(2);
  return rest ? `${month}/${rest}` : month;
}

export interface ParsedExpiry {
  month: number;
  year: number;
}

export function parseExpiry(value: string): ParsedExpiry | null {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return null;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (Number.isNaN(month) || Number.isNaN(year)) return null;
  return { month, year };
}

export function isExpiryComplete(value: string): boolean {
  return /^\d{2}\/\d{2}$/.test(value);
}

export function isExpiryValid(value: string, now: Date = new Date()): boolean {
  const parsed = parseExpiry(value);
  if (!parsed) return false;
  if (parsed.month < 1 || parsed.month > 12) return false;

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (parsed.year < currentYear) return false;
  if (parsed.year === currentYear && parsed.month < currentMonth) return false;
  if (parsed.year > currentYear + 20) return false;
  return true;
}
