import { useSyncExternalStore } from "react";
import { Observable, useObservable } from "./observable";

export const minute = 60_000;

/** The time, told again at the start of every minute while something reads it. */
class Clock extends Observable<number> {
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super(Date.now());
  }

  protected override onObserved() {
    this.#tick();
  }

  protected override onUnobserved() {
    clearTimeout(this.#timer);
  }

  #tick = () => {
    this.publish(Date.now());
    this.#timer = setTimeout(this.#tick, minute - (Date.now() % minute));
  };
}

const clock = new Clock();

export function useNow(): number {
  return useObservable(clock);
}

/** The start of today, which re-renders only when the day changes. */
export function useToday(): number {
  return useSyncExternalStore(clock.subscribe, () => new Date().setHours(0, 0, 0, 0));
}
