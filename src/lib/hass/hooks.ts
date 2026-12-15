import { callService, type HassEntity } from "home-assistant-js-websocket";
import { useSyncExternalStore } from "react";
import { useStore } from "zustand";
import { useHassStore } from "./context";
import { noStates, type HassState } from "./store";

/**
 * Reads a value from the store and re-renders only when it changes.
 * `read` must return a primitive or an object already held by the store:
 * a freshly built array or object would re-render on every state change.
 */
export function useHassValue<T>(read: (state: HassState) => T): T {
  return useStore(useHassStore(), read);
}

/** Unchanged entities keep their object identity, so this re-renders only for `entityId`. */
export function useEntity(entityId: string): HassEntity | undefined {
  return useHassValue((state) => state.states[entityId]);
}

/** Tells an entity that is missing from one that Home Assistant has not sent yet. */
export function useStatesArrived(): boolean {
  return useHassValue(({ states }) => states !== noStates);
}

/** Calls a service on some entities. Resolves to false when it fails. */
export function useEntityService() {
  const connection = useConnection();

  return (
    domain: string,
    service: string,
    entityId: string | string[],
    data: object = {},
  ): Promise<boolean> =>
    callService(connection, domain, service, data, { entity_id: entityId }).then(
      () => true,
      () => false,
    );
}

export function isAvailable(entity: HassEntity | undefined): entity is HassEntity {
  return entity !== undefined && entity.state !== "unavailable";
}

/** For websocket calls beyond the entities: history, statistics, energy. */
export function useConnection() {
  // Read without subscribing, as it never changes.
  return useHassStore().getState().connection;
}

/** False while the websocket is down and reconnecting, after a drop or a rest in the background. */
export function useConnected(): boolean {
  const connection = useConnection();
  return useSyncExternalStore(
    (listener) => {
      connection.addEventListener("ready", listener);
      connection.addEventListener("disconnected", listener);
      return () => {
        connection.removeEventListener("ready", listener);
        connection.removeEventListener("disconnected", listener);
      };
    },
    () => connection.connected,
  );
}

/** The address of Home Assistant, without a trailing slash. Empty before signing in. */
export function useHassUrl(): string {
  const hassUrl = useConnection().options.auth?.data.hassUrl ?? "";
  return hassUrl.replace(/\/+$/, "");
}
