import { formatNumber } from "@ui-sdk/core/number";

const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1 };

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
