import type { Connection, HassEntities } from "home-assistant-js-websocket";
import { createStore, type StoreApi } from "zustand";

export interface HassState {
  /** The same for the whole life of the store. */
  connection: Connection;
  states: HassEntities;
}

/**
 * Holds the latest Home Assistant state outside React. Home Assistant pushes
 * state changes many times a second, so components subscribe to the slice they
 * read instead of re-rendering from the top.
 */
export type HassStore = StoreApi<HassState>;

/** What the store holds until Home Assistant sends its entities, right after connecting. */
export const noStates: HassEntities = {};

export function createHassStore(connection: Connection): HassStore {
  return createStore<HassState>(() => ({ connection, states: noStates }));
}
