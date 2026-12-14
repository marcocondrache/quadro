import { formatNumber } from "@ui-sdk/core/number";

const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1 };

/** Italian leaves four figures together, as in "1018 hPa". */
export function formatWhole(value: number): string {
  return formatNumber(value, "it-IT", { maximumFractionDigits: 0 });
}

export function formatDecimal(value: number): string {
  return formatNumber(value, "it-IT", oneDecimal);
}

export function formatKilowatts(watts: number): string {
  return `${formatDecimal(watts / 1000)} kW`;
}

export function formatDegrees(degrees: number): string {
  return `${formatDecimal(degrees)}°`;
}

/** Puts the known details on one line, for example "In funzione · Acqua a 24°". */
export function joinDetails(...details: (string | undefined)[]): string {
  return details.filter((detail) => detail !== undefined).join(" · ");
}

const time = new Intl.DateTimeFormat("it-IT", { hour: "numeric", minute: "2-digit" });
const weekday = new Intl.DateTimeFormat("it-IT", { weekday: "short" });
const day = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" });

/** For example "14:35". */
export function formatTime(timestamp: number): string {
  return time.format(timestamp);
}

/** For example "sab". */
export function formatWeekday(timestamp: number): string {
  return weekday.format(timestamp);
}

/** For example "12 dic". */
export function formatDay(timestamp: number): string {
  return day.format(timestamp);
}
