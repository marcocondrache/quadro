import type { HassEntities } from "home-assistant-js-websocket";
import { useHassValue } from "./hooks";

/** The total watts of some entities, or undefined while any of them is unavailable. */
export function usePower(entityIds: string[]): number | undefined {
  return useHassValue(({ states }) => totalWatts(states, entityIds));
}

export function totalWatts(states: HassEntities, entityIds: string[]): number | undefined {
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
