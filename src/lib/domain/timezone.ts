export const DEFAULT_TIMEZONE = "Asia/Kolkata";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function parseDateParts(dateStr: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new Error(`Invalid YYYY-MM-DD date string: "${dateStr}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new Error(`Non-existent calendar date: "${dateStr}"`);
  }
  return { year, month, day };
}

export function formatDateParts(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, "0");
  const m = String(month).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayInTimeZone(
  timeZone: string = DEFAULT_TIMEZONE,
  now: Date = new Date()
): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const formatted = formatter.format(now);
  // en-CA yields YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) {
    return formatted;
  }
  const parts = formatter.formatToParts(now);
  const year = parts.find((p) => p.type === "year")?.value ?? "2027";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function getDayOfWeekIndex(dateStr: string): number {
  const { year, month, day } = parseDateParts(dateStr);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function getDayOfWeekName(dateStr: string): string {
  return DAY_NAMES[getDayOfWeekIndex(dateStr)];
}

export function isWeekendDate(dateStr: string): boolean {
  const dow = getDayOfWeekIndex(dateStr);
  return dow === 0 || dow === 6;
}

export function addDays(dateStr: string, deltaDays: number): string {
  const { year, month, day } = parseDateParts(dateStr);
  const d = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return formatDateParts(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function diffDays(fromDateStr: string, toDateStr: string): number {
  const a = parseDateParts(fromDateStr);
  const b = parseDateParts(toDateStr);
  const msA = Date.UTC(a.year, a.month - 1, a.day);
  const msB = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((msB - msA) / 86_400_000);
}

export function enumerateDates(startDateStr: string, endDateStr: string): string[] {
  const total = diffDays(startDateStr, endDateStr);
  if (total < 0) return [];
  const dates: string[] = [];
  for (let i = 0; i <= total; i++) {
    dates.push(addDays(startDateStr, i));
  }
  return dates;
}

export function getWeekBounds(dateStr: string): {
  monday: string;
  sunday: string;
  saturday: string;
  days: string[];
} {
  const dow = getDayOfWeekIndex(dateStr); // 0=Sun..6=Sat
  const offsetFromMonday = dow === 0 ? -6 : 1 - dow;
  const monday = addDays(dateStr, offsetFromMonday);
  const saturday = addDays(monday, 5);
  const sunday = addDays(monday, 6);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  return { monday, saturday, sunday, days };
}

/**
 * Returns the target weekend dates (Saturday and Sunday) relative to referenceDateStr,
 * ensuring neither returned slot is earlier than referenceDateStr.
 * If referenceDateStr is Monday-Saturday, returns this week's [Saturday, Sunday] (filtering past Saturday if Sunday).
 * If referenceDateStr is Sunday, returns [Sunday] of today OR next week's [Saturday, Sunday] when afterSunday is requested.
 */
export function getUpcomingWeekend(
  referenceDateStr: string,
  options?: { includeTodayIfWeekend?: boolean; nextWeekAfterSunday?: boolean }
): { saturday: string; sunday: string; weekendKey: string; usableDates: string[] } {
  const includeToday = options?.includeTodayIfWeekend ?? true;
  const { saturday, sunday } = getWeekBounds(referenceDateStr);
  const dow = getDayOfWeekIndex(referenceDateStr);

  if (dow === 0 && options?.nextWeekAfterSunday) {
    const nextSat = addDays(referenceDateStr, 6);
    const nextSun = addDays(referenceDateStr, 7);
    return {
      saturday: nextSat,
      sunday: nextSun,
      weekendKey: `${nextSat}_${nextSun}`,
      usableDates: [nextSat, nextSun],
    };
  }

  const usableDates: string[] = [];
  if (saturday > referenceDateStr || (includeToday && saturday === referenceDateStr)) {
    usableDates.push(saturday);
  }
  if (sunday > referenceDateStr || (includeToday && sunday === referenceDateStr)) {
    usableDates.push(sunday);
  }

  if (usableDates.length === 0) {
    const nextSat = addDays(saturday, 7);
    const nextSun = addDays(sunday, 7);
    return {
      saturday: nextSat,
      sunday: nextSun,
      weekendKey: `${nextSat}_${nextSun}`,
      usableDates: [nextSat, nextSun],
    };
  }

  return {
    saturday,
    sunday,
    weekendKey: `${saturday}_${sunday}`,
    usableDates,
  };
}

export function formatReadableDate(dateStr: string): string {
  const { year, month, day } = parseDateParts(dateStr);
  const dow = getDayOfWeekName(dateStr).slice(0, 3);
  return `${dow}, ${MONTH_SHORT_NAMES[month - 1]} ${day}, ${year}`;
}

export function getMonthGridDates(year: number, month: number): {
  monthStart: string;
  monthEnd: string;
  gridDates: string[];
} {
  const monthStart = formatDateParts(year, month, 1);
  const nextMonthStart =
    month === 12 ? formatDateParts(year + 1, 1, 1) : formatDateParts(year, month + 1, 1);
  const monthEnd = addDays(nextMonthStart, -1);

  const startDow = getDayOfWeekIndex(monthStart);
  const offsetToMonday = startDow === 0 ? -6 : 1 - startDow;
  const gridStart = addDays(monthStart, offsetToMonday);

  // Always render 42 cells (6 weeks x 7 columns Mon-Sun) for stable layout
  const gridDates = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  return { monthStart, monthEnd, gridDates };
}
