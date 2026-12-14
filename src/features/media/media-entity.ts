import { callService } from "home-assistant-js-websocket";
import { useConnection, useHassValue } from "@/lib/hass/hooks";

/** Home Assistant's `MediaPlayerEntityFeature`, the bits of `supported_features`. */
export const MediaFeature = {
  pause: 1,
  volumeSet: 4,
  volumeMute: 8,
  previousTrack: 16,
  nextTrack: 32,
  turnOn: 128,
  turnOff: 256,
  playMedia: 512,
  volumeStep: 1024,
  selectSource: 2048,
  play: 16384,
  browseMedia: 131072,
} as const;

/** Each attribute is read on its own, so a component re-renders only when that one changes. */
export function useStringAttribute(entityId: string, name: string): string | undefined {
  return useHassValue(({ states }) => {
    const value = states[entityId]?.attributes[name];
    return typeof value === "string" && value !== "" ? value : undefined;
  });
}

export function useNumberAttribute(entityId: string, name: string): number | undefined {
  return useHassValue(({ states }) => {
    const value = states[entityId]?.attributes[name];
    return typeof value === "number" && Number.isFinite(value) ? value : undefined;
  });
}

/** Held by the entity, so it keeps its identity until the entity changes. */
export function useStringListAttribute(entityId: string, name: string): string[] | undefined {
  return useHassValue(({ states }) => {
    const value: unknown = states[entityId]?.attributes[name];
    return Array.isArray(value) && value.every((item) => typeof item === "string")
      ? (value as string[])
      : undefined;
  });
}

export function useEntityState(entityId: string): string | undefined {
  return useHassValue(({ states }) => states[entityId]?.state);
}

export function useSupports(entityId: string, feature: number): boolean {
  return useHassValue(({ states }) => {
    const entity = states[entityId];
    const features = entity?.attributes.supported_features;
    return (
      entity !== undefined &&
      entity.state !== "unavailable" &&
      typeof features === "number" &&
      (features & feature) !== 0
    );
  });
}

/** Calls a service with data. Resolves to false when it fails. */
export function useMediaService() {
  const connection = useConnection();

  return (
    domain: string,
    service: string,
    entityId: string | string[],
    data: object = {},
  ): Promise<boolean> =>
    callService(connection, domain, service, data, { entity_id: entityId }).then(
      () => true,
      (error: unknown) => {
        console.error(`Could not call ${domain}.${service}`, error);
        return false;
      },
    );
}
