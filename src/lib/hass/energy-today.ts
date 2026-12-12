import type { Connection } from "home-assistant-js-websocket";
import { useSyncExternalStore } from "react";
import { useEnergyPreferences, type EnergyPreferences } from "./energy-preferences";
import { useConnection } from "./hooks";

/** The recorder compiles statistics every 5 minutes, so asking sooner brings nothing new. */
const refreshEvery = 5 * 60 * 1000;

function solarStatistics({ energy_sources: sources }: EnergyPreferences): string[] {
  return sources.flatMap(({ type, stat_energy_from }) =>
    type === "solar" && stat_energy_from ? [stat_energy_from] : [],
  );
}

/** How much a total has grown since midnight, or null before its first statistic of the day. */
async function fetchTodayKwh(connection: Connection, statisticId: string): Promise<number | null> {
  const { change } = await connection.sendMessagePromise<{ change?: number | null }>({
    type: "recorder/statistic_during_period",
    statistic_id: statisticId,
    calendar: { period: "day" },
    types: ["change"],
    units: { energy: "kWh" },
  });
  return change ?? null;
}

/** Like the Energy dashboard, a source without statistics adds nothing to the others. */
async function fetchSolarToday(
  connection: Connection,
  statisticIds: string[],
): Promise<number | undefined> {
  const changes = await Promise.all(statisticIds.map((id) => fetchTodayKwh(connection, id)));
  const known = changes.filter((change) => change !== null);

  return known.length > 0 ? known.reduce((sum, change) => sum + change, 0) : undefined;
}

/**
 * Today's solar production, shared by everything that shows it. It refreshes only
 * while something does, and keeps the last value for the next page that asks.
 */
class SolarToday {
  #kwh: number | undefined;

  readonly #connection: Connection;
  readonly #statisticIds: string[];
  readonly #listeners = new Set<() => void>();
  #fetchedAt = -Infinity;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(connection: Connection, statisticIds: string[]) {
    this.#connection = connection;
    this.#statisticIds = statisticIds;
  }

  read = () => this.#kwh;

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    if (this.#listeners.size === 1) {
      const wait = Math.max(0, this.#fetchedAt + refreshEvery - Date.now());
      this.#timer = setTimeout(this.#refresh, wait);
    }

    return () => {
      this.#listeners.delete(listener);
      if (this.#listeners.size === 0) {
        clearTimeout(this.#timer);
      }
    };
  };

  #refresh = () => {
    this.#fetchedAt = Date.now();
    this.#timer = setTimeout(this.#refresh, refreshEvery);
    fetchSolarToday(this.#connection, this.#statisticIds).then(this.#publish, (error: unknown) => {
      console.error("Could not read today's solar production", error);
      // An old value could be yesterday's, shown as today's.
      this.#publish(undefined);
    });
  };

  #publish = (kwh: number | undefined) => {
    this.#kwh = kwh;
    for (const listener of this.#listeners) {
      listener();
    }
  };
}

const noPreferences: EnergyPreferences = { energy_sources: [] };

// Keyed by the preferences, so new ones bring a new total, as after a reconnect.
const stores = new WeakMap<EnergyPreferences, SolarToday>();

function solarTodayOf(connection: Connection, preferences: EnergyPreferences): SolarToday {
  const store = stores.get(preferences) ?? new SolarToday(connection, solarStatistics(preferences));
  stores.set(preferences, store);
  return store;
}

const format = new Intl.NumberFormat("it-IT", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Today's solar production in kWh as Italians write it, or undefined while unknown. */
export function useSolarToday(): string | undefined {
  const preferences = useEnergyPreferences() ?? noPreferences;
  const { subscribe, read } = solarTodayOf(useConnection(), preferences);
  const kwh = useSyncExternalStore(subscribe, read);

  return kwh === undefined ? undefined : format.format(kwh);
}
