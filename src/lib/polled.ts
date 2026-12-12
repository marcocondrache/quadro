import { Observable } from "./observable";

/**
 * A value that is fetched again and again while something observes it, and keeps
 * the last answer for the next observer. Undefined until the first answer, and
 * after a failure: an old value could be yesterday's, shown as today's.
 */
export class Polled<T> extends Observable<T | undefined> {
  readonly #fetch: () => Promise<T>;
  readonly #interval: number;
  #fetchedAt = -Infinity;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(fetch: () => Promise<T>, interval: number) {
    super(undefined);
    this.#fetch = fetch;
    this.#interval = interval;
  }

  protected override onObserved() {
    const wait = Math.max(0, this.#fetchedAt + this.#interval - Date.now());
    this.#timer = setTimeout(this.#refresh, wait);
  }

  protected override onUnobserved() {
    clearTimeout(this.#timer);
  }

  #refresh = () => {
    this.#fetchedAt = Date.now();
    this.#timer = setTimeout(this.#refresh, this.#interval);
    this.#fetch().then(
      (value) => this.publish(value),
      (error: unknown) => {
        console.error("Could not refresh a reading", error);
        this.publish(undefined);
      },
    );
  };
}
