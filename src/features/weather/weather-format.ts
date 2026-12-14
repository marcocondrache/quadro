import { formatDegrees } from "@/lib/format";

/** With the minus sign, which is as wide as the digits, unlike the hyphen. */
function withMinusSign(text: string): string {
  return text.replace("-", "−");
}

/** A whole number of degrees, for example "−2°". */
export function formatTemperature(degrees: number): string {
  return withMinusSign(`${Math.round(degrees)}°`);
}

/** For example "−2,4°". */
export function formatPreciseTemperature(degrees: number): string {
  return withMinusSign(formatDegrees(degrees));
}

/** "dalle 18", with the forms Italian wants at midnight and at one. */
export function fromHour(timestamp: number): string {
  const hours = new Date(timestamp).getHours();
  if (hours === 0) {
    return "da mezzanotte";
  }
  return hours === 1 ? "dall'1" : `dalle ${hours}`;
}

/** "alle 23", as `fromHour`. */
export function toHour(timestamp: number): string {
  const hours = new Date(timestamp).getHours();
  if (hours === 0) {
    return "a mezzanotte";
  }
  return hours === 1 ? "all'1" : `alle ${hours}`;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const compassPoints = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];

/** Where the wind comes from, from degrees or from the English letters some providers send. */
export function compassPoint(bearing: unknown): string | undefined {
  if (typeof bearing === "string") {
    return bearing.replaceAll("W", "O");
  }
  if (typeof bearing !== "number") {
    return undefined;
  }
  return compassPoints[Math.round(bearing / 45) % compassPoints.length];
}
