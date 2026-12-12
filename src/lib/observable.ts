import { useSyncExternalStore } from "react";

/** A value kept outside React, which re-renders only the components that read it. */
export class Observable<T> {
  #value: T;
  readonly #listeners = new Set<() => void>();

  constructor(initial: T) {
    this.#value = initial;
  }

  read = (): T => this.#value;

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    if (this.#listeners.size === 1) {
      this.onObserved();
    }

    return () => {
      this.#listeners.delete(listener);
      if (this.#listeners.size === 0) {
        this.onUnobserved();
      }
    };
  };

  protected get isObserved(): boolean {
    return this.#listeners.size > 0;
  }

  protected publish(value: T) {
    this.#value = value;
    for (const listener of this.#listeners) {
      listener();
    }
  }

  /** Runs when the first listener arrives, to start the work that keeps the value fresh. */
  protected onObserved() {}

  /** Runs when the last listener leaves, to stop that work. */
  protected onUnobserved() {}
}

export function useObservable<T>(observable: Observable<T>): T {
  return useSyncExternalStore(observable.subscribe, observable.read);
}
