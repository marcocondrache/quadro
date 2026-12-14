import { callService, type HassEntity } from "home-assistant-js-websocket";
import { useSyncExternalStore } from "react";
import { useHassStore } from "./context";
import type { HassState } from "./store";

/**
 * Reads a value from the store and re-renders only when it changes.
 * `read` must return a primitive or an object already held by the store:
 * a freshly built array or object would re-render on every state change.
 */
export function useHassValue<T>(read: (state: HassState) => T): T {
  const store = useHassStore();
  return useSyncExternalStore(store.subscribe, () => read(store.read()));
}

/** Unchanged entities keep their object identity, so this re-renders only for `entityId`. */
export function useEntity(entityId: string): HassEntity | undefined {
  return useHassValue((state) => state.states[entityId]);
}

export function useUser() {
  return useHassValue((state) => state.user);
}

/** Calls a service on some entities. Resolves to false when it fails. */
export function useEntityService() {
  const { connection } = useHassStore();

  return (domain: string, service: string, entityId: string | string[]): Promise<boolean> =>
    callService(connection, domain, service, {}, { entity_id: entityId }).then(
      () => true,
      () => false,
    );
}

export function isAvailable(entity: HassEntity | undefined): entity is HassEntity {
  return entity !== undefined && entity.state !== "unavailable";
}

/** For websocket calls beyond the entities: history, statistics, energy. */
export function useConnection() {
  return useHassStore().connection;
}
