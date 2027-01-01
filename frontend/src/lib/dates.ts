export type Urgency = "open" | "safe" | "soon" | "urgent" | "closed";

const DAY = 86_400_000;
const INDIA_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

export function todayInIndia(now: Date = new Date()): string {
  return INDIA_DATE.format(now);
}

export function daysUntil(date: string, today: string): number {
  return Math.round((Date.parse(date) - Date.parse(today)) / DAY);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
}

export function urgencyOf(lastDate: string | null, today: string): Urgency {
  if (lastDate === null) return "open";
  const days = daysUntil(lastDate, today);
  if (days < 0) return "closed";
  if (days === 0) return "urgent";
  return days <= 7 ? "soon" : "safe";
}

export function formatDate(date: string, locale: string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    ...(options ?? { day: "numeric", month: "long", year: "numeric" }),
  }).format(Date.parse(date));
}

export function formatDateRange(from: string, to: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatRange(Date.parse(from), Date.parse(to));
}
