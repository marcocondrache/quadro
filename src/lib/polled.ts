import type { Connection } from "home-assistant-js-websocket";
import { Observable } from "./observable";

const firstRetryDelay = 1000;

/**
 * A value that is fetched from Home Assistant again and again while something
 * observes it, and keeps the last answer for the next observer. Undefined until the
 * first answer, and after a failure: an old value could be yesterday's, shown as
 * today's. A failure is tried again with a growing delay, and at once after a
 * reconnect, which otherwise leaves a fresh value alone.
 */
export class Polled<T> extends Observable<T | undefined> {
  readonly #connection: Connection;
  readonly #fetch: () => Promise<T>;
  readonly #interval: number;
  #fetchedAt = -Infinity;
  #retryDelay = firstRetryDelay;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(connection: Connection, fetch: () => Promise<T>, interval: number) {
    super(undefined);
    this.#connection = connection;
    this.#fetch = fetch;
    this.#interval = interval;
  }

  protected override onObserved() {
    this.#connection.addEventListener("ready", this.#resume);
    this.#resume();
  }

  protected override onUnobserved() {
    this.#connection.removeEventListener("ready", this.#resume);
    clearTimeout(this.#timer);
  }

  #resume = () => {
    this.#retryDelay = firstRetryDelay;
    this.#refreshIn(Math.max(0, this.#fetchedAt + this.#interval - Date.now()));
  };

  #refreshIn(delay: number) {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(this.#refresh, delay);
  }

  #refresh = () => {
    this.#fetchedAt = Date.now();
    this.#refreshIn(this.#interval);
    this.#fetch().then(
      (value) => {
        this.#retryDelay = firstRetryDelay;
        this.publish(value);
      },
      (error: unknown) => {
        console.error("Could not refresh a reading", error);
        this.#fetchedAt = -Infinity;
        this.publish(undefined);
        this.#retry();
      },
    );
  };

  #retry() {
    if (!this.isObserved) {
      return;
    }
    this.#refreshIn(this.#retryDelay);
    this.#retryDelay = Math.min(this.#retryDelay * 2, this.#interval);
  }
}
