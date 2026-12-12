import type { Connection } from "home-assistant-js-websocket";
import { useSyncExternalStore } from "react";
import { useConnection } from "./hooks";

export interface EnergySource {
  type: string;
  stat_energy_from?: string;
  stat_energy_to?: string;
  stat_rate?: string;
  stat_soc?: string;
}

/** The configuration of Home Assistant's Energy dashboard. */
export interface EnergyPreferences {
  energy_sources: EnergySource[];
}

const firstRetryDelay = 1000;
const longestRetryDelay = 30_000;

/**
 * Fetches the preferences while anything is subscribed: again after a failure,
 * with a growing delay, and after the websocket reconnects.
 */
class PreferencesStore {
  readonly #connection: Connection;
  readonly #listeners = new Set<() => void>();
  #preferences: EnergyPreferences | undefined;
  #requesting = false;
  #retryDelay = firstRetryDelay;
  #retryTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(connection: Connection) {
    this.#connection = connection;
  }

  /** The last successful answer, kept while a newer one is on its way or failing. */
  read = () => this.#preferences;

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    if (this.#listeners.size === 1) {
      this.#connection.addEventListener("ready", this.#refresh);
      this.#refresh();
    }
    return () => {
      this.#listeners.delete(listener);
      if (this.#listeners.size === 0) {
        this.#connection.removeEventListener("ready", this.#refresh);
        clearTimeout(this.#retryTimer);
      }
    };
  };

  #refresh = () => {
    clearTimeout(this.#retryTimer);
    this.#retryDelay = firstRetryDelay;
    void this.#request();
  };

  async #request() {
    // A lost connection rejects the requests it was carrying, so one that is
    // still pending will be answered by the current connection.
    if (this.#requesting) {
      return;
    }
    this.#requesting = true;
    try {
      this.#preferences = await this.#connection.sendMessagePromise<EnergyPreferences>({
        type: "energy/get_prefs",
      });
      this.#listeners.forEach((listener) => listener());
    } catch (error) {
      console.error("Could not read the energy configuration", error);
      this.#scheduleRetry();
    } finally {
      this.#requesting = false;
    }
  }

  #scheduleRetry() {
    if (this.#listeners.size === 0) {
      return;
    }
    this.#retryTimer = setTimeout(() => void this.#request(), this.#retryDelay);
    this.#retryDelay = Math.min(this.#retryDelay * 2, longestRetryDelay);
  }
}

const stores = new WeakMap<Connection, PreferencesStore>();

function storeFor(connection: Connection): PreferencesStore {
  const store = stores.get(connection) ?? new PreferencesStore(connection);
  stores.set(connection, store);
  return store;
}

/** Undefined until Home Assistant has answered once. All callers share one request. */
export function useEnergyPreferences(): EnergyPreferences | undefined {
  const { subscribe, read } = storeFor(useConnection());
  return useSyncExternalStore(subscribe, read);
}
