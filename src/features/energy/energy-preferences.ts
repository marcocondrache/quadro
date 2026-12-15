import type { Connection } from "home-assistant-js-websocket";
import { useConnection } from "@/lib/hass/hooks";
import { Observable, useObservable } from "@/lib/observable";

export interface EnergySource {
  type: string;
  stat_energy_from?: string | null;
  stat_energy_to?: string | null;
  stat_rate?: string | null;
  stat_soc?: string | null;
  /** Grid: the price of a kWh bought, fixed or read from an entity. */
  number_energy_price?: number | null;
  entity_energy_price?: string | null;
  /** Grid: the price of a kWh sold. */
  number_energy_price_export?: number | null;
  entity_energy_price_export?: string | null;
  /** Solar: the config entries that forecast its production. */
  config_entry_solar_forecast?: string[] | null;
}

/** A device or a circuit of the house with its own meter. */
export interface EnergyDevice {
  stat_consumption: string;
  name?: string | null;
  /** The meter of another device that also counts this one, as a circuit its socket. */
  included_in_stat?: string | null;
}

/** The configuration of Home Assistant's Energy dashboard. */
export interface EnergyPreferences {
  energy_sources: EnergySource[];
  device_consumption?: EnergyDevice[];
}

export const noPreferences: EnergyPreferences = { energy_sources: [] };

/** The statistic of the device that counts this one too, if it is a device of the dashboard. */
export function parentOf(device: EnergyDevice, devices: EnergyDevice[]): string | undefined {
  const parent = device.included_in_stat;
  return parent && devices.some(({ stat_consumption }) => stat_consumption === parent)
    ? parent
    : undefined;
}

type StatisticField = "stat_energy_from" | "stat_energy_to" | "stat_rate" | "stat_soc";

/** The statistics that every source of a type has in a field. */
export function statisticsOf(
  { energy_sources: sources }: EnergyPreferences,
  type: string,
  field: StatisticField,
): string[] {
  return sources.flatMap((source) => {
    const statisticId = source[field];
    return source.type === type && statisticId ? [statisticId] : [];
  });
}

const firstRetryDelay = 1000;
const longestRetryDelay = 30_000;

/**
 * Fetches the preferences while anything is subscribed: again after a failure,
 * with a growing delay, and after the websocket reconnects. The last answer stays
 * while a newer one is on its way or failing, and when the newer one says the same:
 * what was fetched for it is kept by its identity.
 */
class PreferencesStore extends Observable<EnergyPreferences | undefined> {
  readonly #connection: Connection;
  #requesting = false;
  #retryDelay = firstRetryDelay;
  #retryTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(connection: Connection) {
    super(undefined);
    this.#connection = connection;
  }

  protected override onObserved() {
    this.#connection.addEventListener("ready", this.#refresh);
    this.#refresh();
  }

  protected override onUnobserved() {
    this.#connection.removeEventListener("ready", this.#refresh);
    clearTimeout(this.#retryTimer);
  }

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
      const preferences = await this.#connection.sendMessagePromise<EnergyPreferences>({
        type: "energy/get_prefs",
      });
      if (JSON.stringify(preferences) !== JSON.stringify(this.read())) {
        this.publish(preferences);
      }
    } catch (error) {
      console.error("Could not read the energy configuration", error);
      this.#scheduleRetry();
    } finally {
      this.#requesting = false;
    }
  }

  #scheduleRetry() {
    if (!this.isObserved) {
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
  return useObservable(storeFor(useConnection()));
}
