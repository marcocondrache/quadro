import { formatNumber } from "@ui-sdk/core/number";
import { formatLocale, t } from "@/lib/i18n";

const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1 };

export function formatWhole(value: number): string {
  return formatNumber(value, formatLocale, { maximumFractionDigits: 0 });
}

export function formatDecimal(value: number): string {
  return formatNumber(value, formatLocale, oneDecimal);
}

export function formatKilowatts(watts: number): string {
  return `${formatDecimal(watts / 1000)} kW`;
}

export function formatDegrees(degrees: number): string {
  return `${formatDecimal(degrees)}°`;
}

/** For example "45 min" or "2 h 30 min". */
export function formatMinutes(minutes: number): string {
  const whole = Math.round(minutes);
  const hours = Math.floor(whole / 60);
  const rest = whole % 60;

  return [hours > 0 ? `${formatWhole(hours)} h` : "", rest > 0 || hours === 0 ? `${rest} min` : ""]
    .filter((part) => part !== "")
    .join(" ");
}

/** Puts the known details on one line, for example "Running · Water at 24°". */
export function joinDetails(...details: (string | undefined)[]): string {
  return details.filter((detail) => detail !== undefined).join(" · ");
}

const time = new Intl.DateTimeFormat(formatLocale, { hour: "numeric", minute: "2-digit" });
const weekday = new Intl.DateTimeFormat(formatLocale, { weekday: "short" });
const day = new Intl.DateTimeFormat(formatLocale, { day: "numeric", month: "short" });

/** For example "14:35", or "2:35 PM" in the United States. */
export function formatTime(timestamp: number): string {
  return time.format(timestamp);
}

/** For example "Sat". */
export function formatWeekday(timestamp: number): string {
  return weekday.format(timestamp);
}

/** For example "12 Dec", or "Dec 12" in the United States. */
export function formatDay(timestamp: number): string {
  return day.format(timestamp);
}

/** "Today", "Yesterday", then the date. */
export function formatRecentDay(timestamp: number): string {
  const now = new Date();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const date = new Date(timestamp).toDateString();

  if (date === now.toDateString()) {
    return t({ en: "Today", it: "Oggi" });
  }
  return date === yesterday.toDateString()
    ? t({ en: "Yesterday", it: "Ieri" })
    : formatDay(timestamp);
}
