import type { HassEntities } from "home-assistant-js-websocket";
import { useUsedEntities, type UsedEntity } from "@/features/account/used-entities";
import { useHassValue } from "@/lib/hass/hooks";

function isSilent(states: HassEntities, { entityId }: UsedEntity): boolean {
  return states[entityId]?.state === "unavailable";
}

/** The entities quadro reads that don't answer. */
export function useUnavailableEntities(): UsedEntity[] {
  const used = useUsedEntities();
  // A string, so that only a change of which ones are silent renders again.
  const silentIds = useHassValue(({ states }) =>
    used
      .filter((entity) => isSilent(states, entity))
      .map(({ entityId }) => entityId)
      .join(),
  );
  const silent = new Set(silentIds.split(","));

  return used.filter(({ entityId }) => silent.has(entityId));
}

export function useHasUnavailableEntities(): boolean {
  const used = useUsedEntities();
  return useHassValue(({ states }) => used.some((entity) => isSilent(states, entity)));
}
