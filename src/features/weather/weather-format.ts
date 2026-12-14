import { formatDegrees, formatTime } from "@/lib/format";
import { t } from "@/lib/i18n";

/** With the minus sign, which is as wide as the digits, unlike the hyphen. */
function withMinusSign(text: string): string {
  return text.replace("-", "−");
}

/** A whole number of degrees, for example "−2°". */
export function formatTemperature(degrees: number): string {
  return withMinusSign(`${Math.round(degrees)}°`);
}

/** For example "−2.4°". */
export function formatPreciseTemperature(degrees: number): string {
  return withMinusSign(formatDegrees(degrees));
}

/** "from 18:00", or in Italian "dalle 18", with the forms it wants at midnight and at one. */
export function fromHour(timestamp: number): string {
  const hours = new Date(timestamp).getHours();
  if (hours === 0) {
    return t({ en: "from midnight", it: "da mezzanotte" });
  }
  return t({
    en: `from ${formatTime(timestamp)}`,
    it: hours === 1 ? "dall'1" : `dalle ${hours}`,
  });
}

/** "to 23:00", as `fromHour`. */
export function toHour(timestamp: number): string {
  const hours = new Date(timestamp).getHours();
  if (hours === 0) {
    return t({ en: "to midnight", it: "a mezzanotte" });
  }
  return t({
    en: `to ${formatTime(timestamp)}`,
    it: hours === 1 ? "all'1" : `alle ${hours}`,
  });
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const compassPoints = t({
  en: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
  it: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
});

/** Where the wind comes from, from degrees or from the English letters some providers send. */
export function compassPoint(bearing: unknown): string | undefined {
  if (typeof bearing === "string") {
    return t({ en: bearing, it: bearing.replaceAll("W", "O") });
  }
  if (typeof bearing !== "number") {
    return undefined;
  }
  return compassPoints[Math.round(bearing / 45) % compassPoints.length];
}
