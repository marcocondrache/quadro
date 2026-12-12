import type {
  Connection,
  HassEntities,
  HassServiceTarget,
  HassUser,
} from "home-assistant-js-websocket";
import { Observable } from "@/lib/observable";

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

export interface HassState {
  states: HassEntities;
  user: HassUser | undefined;
  narrow: boolean;
}

/**
 * Holds the latest Home Assistant state outside React. The frontend hands the
 * panel a new `hass` object on every state change in the house, so components
 * subscribe to the slice they read instead of re-rendering from the top.
 */
export class HassStore extends Observable<HassState> {
  readonly connection: Connection;
  readonly actions: HassActions;

  constructor(connection: Connection, actions: HassActions) {
    super({ states: {}, user: undefined, narrow: false });
    this.connection = connection;
    this.actions = actions;
  }

  update(patch: Partial<HassState>) {
    const state = this.read();
    const changed = (Object.keys(patch) as Array<keyof HassState>).some(
      (key) => patch[key] !== state[key],
    );
    if (changed) {
      this.publish({ ...state, ...patch });
    }
  }
}
