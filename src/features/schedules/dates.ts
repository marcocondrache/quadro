import { formatDay, formatTime, formatWeekday } from "@/lib/format";
import { t } from "@/lib/i18n";

/** Calendar days from today to a timestamp, negative in the past. */
function daysFromToday(timestamp: number, now: number): number {
  const midnight = (time: number) => new Date(time).setHours(0, 0, 0, 0);
  // Rounded because the days that change the clock are not 24 hours long.
  return Math.round((midnight(timestamp) - midnight(now)) / (24 * 60 * 60 * 1000));
}

/** For example "today", "tomorrow", "Mon" or "12 Dec". */
function dayName(timestamp: number, now: number): string {
  const days = daysFromToday(timestamp, now);
  if (days === 0) {
    return t({ en: "today", it: "oggi" });
  }
  if (days === 1) {
    return t({ en: "tomorrow", it: "domani" });
  }
  if (days === -1) {
    return t({ en: "yesterday", it: "ieri" });
  }
  return Math.abs(days) < 7 ? formatWeekday(timestamp) : formatDay(timestamp);
}

/** For example "yesterday at 17:08". */
export function formatMoment(timestamp: number, now: number): string {
  const day = dayName(timestamp, now);
  const time = formatTime(timestamp);
  return t({ en: `${day} at ${time}`, it: `${day} alle ${time}` });
}

/** Like `formatMoment`, but today is understood: "at 17:12", "tomorrow at 07:00". */
export function formatUpcoming(timestamp: number, now: number): string {
  return daysFromToday(timestamp, now) === 0
    ? t({ en: `at ${formatTime(timestamp)}`, it: `alle ${formatTime(timestamp)}` })
    : formatMoment(timestamp, now);
}
