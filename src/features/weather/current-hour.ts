import { useClock } from "@/lib/clock";

export const hour = 3_600_000;

/** When the current hour began. A forecast that doesn't change still moves past it. */
export function useCurrentHour(): number {
  return useClock(() => new Date().setMinutes(0, 0, 0));
}
