import { formatDay, formatTime, formatWeekday } from "@/lib/format";

/** Calendar days from today to a timestamp, negative in the past. */
function daysFromToday(timestamp: number, now: number): number {
  const midnight = (time: number) => new Date(time).setHours(0, 0, 0, 0);
  // Rounded because the days that change the clock are not 24 hours long.
  return Math.round((midnight(timestamp) - midnight(now)) / (24 * 60 * 60 * 1000));
}

/** For example "oggi", "domani", "lun" or "12 dic". */
function dayName(timestamp: number, now: number): string {
  const days = daysFromToday(timestamp, now);
  if (days === 0) {
    return "oggi";
  }
  if (days === 1) {
    return "domani";
  }
  if (days === -1) {
    return "ieri";
  }
  return Math.abs(days) < 7 ? formatWeekday(timestamp) : formatDay(timestamp);
}

/** For example "ieri alle 17:08". */
export function formatMoment(timestamp: number, now: number): string {
  return `${dayName(timestamp, now)} alle ${formatTime(timestamp)}`;
}

/** Like `formatMoment`, but today is understood: "alle 17:12", "domani alle 07:00". */
export function formatUpcoming(timestamp: number, now: number): string {
  return daysFromToday(timestamp, now) === 0
    ? `alle ${formatTime(timestamp)}`
    : formatMoment(timestamp, now);
}
