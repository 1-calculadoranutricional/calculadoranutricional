export const MIN_BIRTH_YEAR = 1900;

export interface ParsedBirthDate {
  readonly day: number;
  readonly month: number;
  readonly year: number;
  readonly date: Date;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function normalizeDateOnly(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function isValidBirthDate(date: Date, today = new Date()): boolean {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return false;
  const target = normalizeDateOnly(date);
  const current = normalizeDateOnly(today);
  return target.getFullYear() >= MIN_BIRTH_YEAR && target.getTime() <= current.getTime();
}

export function formatDatePartsToDisplay(day: number, month: number, year: number): string {
  return `${pad2(day)}/${pad2(month)}/${year}`;
}

export function formatDateToDisplay(date: Date, today = new Date()): string {
  if (!isValidBirthDate(date, today)) return '';
  return formatDatePartsToDisplay(date.getDate(), date.getMonth() + 1, date.getFullYear());
}

export function parseDisplayDate(text: string, today = new Date()): ParsedBirthDate | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  if (year < MIN_BIRTH_YEAR || month < 1 || month > 12 || day < 1) return null;

  const date = new Date(year, month - 1, day);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  if (!isValidBirthDate(date, today)) return null;
  return { day, month, year, date };
}
