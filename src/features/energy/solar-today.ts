import type { Connection } from "home-assistant-js-websocket";
import { useConnection } from "@/lib/hass/hooks";
import { useObservable } from "@/lib/observable";
import { Polled } from "@/lib/polled";
import {
  noPreferences,
  statisticsOf,
  useEnergyPreferences,
  type EnergyPreferences,
} from "./energy-preferences";
import { statisticsInterval } from "./statistics";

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

type SolarToday = Polled<number | undefined>;

// Keyed by the preferences, so new ones bring a new total, as after a reconnect.
const stores = new WeakMap<EnergyPreferences, SolarToday>();

function solarTodayOf(connection: Connection, preferences: EnergyPreferences): SolarToday {
  const statisticIds = statisticsOf(preferences, "solar", "stat_energy_from");
  const store =
    stores.get(preferences) ??
    new Polled(() => fetchSolarToday(connection, statisticIds), statisticsInterval);
  stores.set(preferences, store);
  return store;
}

/** Today's solar production in kWh, or undefined while unknown. */
export function useSolarToday(): number | undefined {
  const preferences = useEnergyPreferences() ?? noPreferences;
  return useObservable(solarTodayOf(useConnection(), preferences));
}
