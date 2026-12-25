const DAY = 86_400_000;

/** Calendar dates are handled as local `YYYY-MM-DD` strings to avoid timezone drift. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseDate(value: string): Date {
  return value.length === 10 ? new Date(`${value}T12:00:00`) : new Date(value);
}

export function addDays(value: string, days: number): string {
  const date = parseDate(value);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY);
}

/** True for records created moments ago, so the screen can point them out. */
export const isJustNow = (iso: string, seconds = 8) =>
  Date.now() - new Date(iso).getTime() < seconds * 1000;
