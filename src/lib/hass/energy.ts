import type { HassEntities } from "home-assistant-js-websocket";
import { useEnergyPreferences, type EnergyPreferences } from "./energy-preferences";
import { useHassValue } from "./hooks";

export type EnergyNode = "solar" | "battery" | "grid" | "home";

/**
 * The entities with the power of each node. Batteries are positive while they
 * discharge and the grid is positive while the house buys from it.
 */
export interface EnergyEntities {
  power: Record<EnergyNode, string[]>;
  batteryLevel: string | undefined;
}

const noEntities: EnergyEntities = {
  power: { solar: [], battery: [], grid: [], home: [] },
  batteryLevel: undefined,
};

function energyEntities({ energy_sources: sources }: EnergyPreferences): EnergyEntities {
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
  const preferences = useEnergyPreferences();
  return preferences ? energyEntities(preferences) : noEntities;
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

/** Not a number while the entity is missing or unavailable. */
export function watts(states: HassEntities, entityId: string): number {
  const entity = states[entityId];
  const value = Number.parseFloat(entity?.state ?? "");
  return entity?.attributes.unit_of_measurement === "kW" ? value * 1000 : value;
}
