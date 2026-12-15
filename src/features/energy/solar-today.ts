import { useQuery } from "@tanstack/react-query";
import type { Connection } from "home-assistant-js-websocket";
import { useToday } from "@/lib/clock";
import { useConnection } from "@/lib/hass/hooks";
import { polled } from "@/lib/hass/queries";
import { noPreferences, statisticsOf, useEnergyPreferences } from "./energy-preferences";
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
): Promise<number | null> {
  const changes = await Promise.all(statisticIds.map((id) => fetchTodayKwh(connection, id)));
  const known = changes.filter((change) => change !== null);

  return known.length > 0 ? known.reduce((sum, change) => sum + change, 0) : null;
}

/** Today's solar production in kWh, or undefined while unknown. */
export function useSolarToday(): number | undefined {
  const connection = useConnection();
  const preferences = useEnergyPreferences() ?? noPreferences;
  const statisticIds = statisticsOf(preferences, "solar", "stat_energy_from");
  const { data } = useQuery({
    ...polled(statisticsInterval),
    queryKey: ["solar-today", useToday(), statisticIds],
    queryFn: () => fetchSolarToday(connection, statisticIds),
    enabled: statisticIds.length > 0,
  });
  return data ?? undefined;
}
