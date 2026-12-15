import { useSyncExternalStore } from "react";

export const minute = 60_000;

/** Calls the listener at the start of every minute. */
function subscribeToMinutes(listener: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const waitForNext = () => {
    timer = setTimeout(
      () => {
        listener();
        waitForNext();
      },
      minute - (Date.now() % minute),
    );
  };

  waitForNext();
  return () => clearTimeout(timer);
}

/**
 * Reads a time again at the start of every minute and re-renders only when it changes.
 * `read` must return the same value for at least a minute, like the start of the hour.
 */
export function useClock(read: () => number): number {
  return useSyncExternalStore(subscribeToMinutes, read);
}

/** When the current minute began. */
export function useNow(): number {
  return useClock(() => new Date().setSeconds(0, 0));
}

/** The start of today, which re-renders only when the day changes. */
export function useToday(): number {
  return useClock(() => new Date().setHours(0, 0, 0, 0));
}
