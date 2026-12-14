import { formatNumber } from "@ui-sdk/core/number";
import { formatWhole } from "@/lib/format";
import { formatLocale } from "@/lib/i18n";

/** For example "82%", from 0.82. */
export function formatShare(fraction: number): string {
  return formatNumber(fraction, formatLocale, { style: "percent", maximumFractionDigits: 0 });
}

/** For example "14 kWh": a forecast is not precise enough for decimals. */
export function formatWholeKwh(kwh: number): string {
  return `${formatWhole(kwh)} kWh`;
}

/** For example "€12.40". */
export function formatMoney(value: number, currency: string): string {
  return formatNumber(value, formatLocale, { style: "currency", currency });
}

const monthInitial = new Intl.DateTimeFormat(formatLocale, { month: "narrow" });
const month = new Intl.DateTimeFormat(formatLocale, { month: "long", year: "numeric" });

/** For example "J" for January. */
export function formatMonthInitial(timestamp: number): string {
  return monthInitial.format(timestamp);
}

/** For example "January 2026". */
export function formatMonth(timestamp: number): string {
  return month.format(timestamp);
}
