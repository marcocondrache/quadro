import { useHassValue } from "@/lib/hass/hooks";

function minuteOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  return date.getHours() * 60 + date.getMinutes();
}

function readTime(value: unknown): number | undefined {
  return typeof value === "string" ? minuteOfDay(Date.parse(value)) : undefined;
}

/**
 * Whether the sun is down at a moment, from the next sunrise and sunset. The days
 * ahead keep the same times: they move by a minute or two a day.
 */
export function useIsNight(): ((timestamp: number) => boolean) | undefined {
  const sunrise = useHassValue(({ states }) => readTime(states["sun.sun"]?.attributes.next_rising));
  const sunset = useHassValue(({ states }) => readTime(states["sun.sun"]?.attributes.next_setting));
  if (sunrise === undefined || sunset === undefined) {
    return undefined;
  }

  return (timestamp) => {
    const minute = minuteOfDay(timestamp);
    return minute < sunrise || minute >= sunset;
  };
}
