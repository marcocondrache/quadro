import type {
  Connection,
  HassEntities,
  HassServiceTarget,
  HassUser,
} from "home-assistant-js-websocket";

export interface HassActions {
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: HassServiceTarget,
  ) => Promise<unknown>;
  openMoreInfo: (entityId: string) => void;
  toggleMenu: () => void;
}

interface HassState {
  states: HassEntities;
  user: HassUser | undefined;
  narrow: boolean;
}

/**
 * Holds the latest Home Assistant state outside React. The frontend hands the
 * panel a new `hass` object on every state change in the house, so components
 * subscribe to the slice they read instead of re-rendering from the top.
 */
export class HassStore {
  readonly connection: Connection;
  readonly actions: HassActions;

  #state: HassState = { states: {}, user: undefined, narrow: false };
  readonly #listeners = new Set<() => void>();

  constructor(connection: Connection, actions: HassActions) {
    this.connection = connection;
    this.actions = actions;
  }

  get state(): Readonly<HassState> {
    return this.#state;
  }

  update(patch: Partial<HassState>) {
    const next = { ...this.#state, ...patch };
    const changed = (Object.keys(patch) as Array<keyof HassState>).some(
      (key) => next[key] !== this.#state[key],
    );
    if (!changed) {
      return;
    }

    this.#state = next;
    for (const listener of this.#listeners) {
      listener();
    }
  }

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };
}
