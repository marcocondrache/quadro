import type { HassEntity } from "home-assistant-js-websocket";
import { createContext, useContext, useSyncExternalStore } from "react";
import type { HassStore } from "./store";

const HassContext = createContext<HassStore | null>(null);

export const HassProvider = HassContext.Provider;

function useHassStore(): HassStore {
  const store = useContext(HassContext);
  if (!store) {
    throw new Error("useHassStore must be used inside <HassProvider>");
  }
  return store;
}

/**
 * Reads a value from the store and re-renders only when it changes.
 * `read` must return a primitive or an object already held by the store:
 * a freshly built array or object would re-render on every state change.
 */
export function useHassValue<T>(read: (state: HassStore["state"]) => T): T {
  const store = useHassStore();
  return useSyncExternalStore(store.subscribe, () => read(store.state));
}

/** Unchanged entities keep their object identity, so this re-renders only for `entityId`. */
export function useEntity(entityId: string): HassEntity | undefined {
  return useHassValue((state) => state.states[entityId]);
}

export function useUser() {
  return useHassValue((state) => state.user);
}

export function useNarrow() {
  return useHassValue((state) => state.narrow);
}

export function useHassActions() {
  return useHassStore().actions;
}

/** For websocket calls the actions don't cover: history, statistics, energy. */
export function useConnection() {
  return useHassStore().connection;
}
