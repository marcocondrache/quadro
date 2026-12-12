import type { Connection, HassEntities } from "home-assistant-js-websocket";
import { useEffect, useState } from "react";
import { useConnection, useHassValue } from "./hooks";

export type EnergyNode = "solar" | "battery" | "grid" | "home";

/**
 * The entities with the power of each node. Batteries are positive while they
 * discharge and the grid is positive while the house buys from it.
 */
export interface EnergyEntities {
  power: Record<EnergyNode, string[]>;
  batteryLevel: string | undefined;
}

interface EnergyPreferences {
  energy_sources: Array<{ type: string; stat_rate?: string; stat_soc?: string }>;
}

const noEntities: EnergyEntities = {
  power: { solar: [], battery: [], grid: [], home: [] },
  batteryLevel: undefined,
};

async function fetchEnergyEntities(connection: Connection): Promise<EnergyEntities> {
  const { energy_sources: sources } = await connection.sendMessagePromise<EnergyPreferences>({
    type: "energy/get_prefs",
  });
  const powerOf = (node: EnergyNode) =>
    sources.flatMap(({ type, stat_rate }) => (type === node && stat_rate ? [stat_rate] : []));

  return {
    power: {
      solar: powerOf("solar"),
      battery: powerOf("battery"),
      grid: powerOf("grid"),
      home: powerOf("home"),
    },
    batteryLevel: sources.find(({ stat_soc }) => stat_soc)?.stat_soc,
  };
}

/** Reads which entities to show from the configuration of Home Assistant's Energy dashboard. */
export function useEnergyEntities(): EnergyEntities {
  const connection = useConnection();
  const [entities, setEntities] = useState(noEntities);

  useEffect(() => {
    let current = true;
    fetchEnergyEntities(connection).then(
      (fetched) => {
        if (current) {
          setEntities(fetched);
        }
      },
      (error: unknown) => console.error("Could not read the energy configuration", error),
    );
    return () => {
      current = false;
    };
  }, [connection]);

  return entities;
}

/** The total watts of some entities, or undefined while any of them is unavailable. */
export function usePower(entityIds: string[]): number | undefined {
  return useHassValue(({ states }) => totalWatts(states, entityIds));
}

function totalWatts(states: HassEntities, entityIds: string[]): number | undefined {
  if (entityIds.length === 0) {
    return undefined;
  }
  const total = entityIds.reduce((sum, entityId) => sum + watts(states, entityId), 0);
  return Number.isNaN(total) ? undefined : total;
}

function watts(states: HassEntities, entityId: string): number {
  const entity = states[entityId];
  const value = Number.parseFloat(entity?.state ?? "");
  return entity?.attributes.unit_of_measurement === "kW" ? value * 1000 : value;
}
