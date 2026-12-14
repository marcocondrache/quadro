import { Observable, useObservable } from "@/lib/observable";

export const hour = 3_600_000;

function startOfHour(): number {
  return new Date().setMinutes(0, 0, 0);
}

/** Publishes the start of the hour as it changes, while anything observes it. */
class HourClock extends Observable<number> {
  #timer: ReturnType<typeof setTimeout> | undefined;

  protected override onObserved() {
    this.#tick();
  }

  protected override onUnobserved() {
    clearTimeout(this.#timer);
  }

  #tick = () => {
    const start = startOfHour();
    this.publish(start);
    this.#timer = setTimeout(this.#tick, start + hour - Date.now());
  };
}

const clock = new HourClock(startOfHour());

/** When the current hour began. A forecast that doesn't change still moves past it. */
export function useCurrentHour(): number {
  return useObservable(clock);
}
