import type { Connection, HassEntities } from "home-assistant-js-websocket";
import { Observable } from "@/lib/observable";

export interface HassState {
  states: HassEntities;
}

/** What the store holds until Home Assistant sends its entities, right after connecting. */
export const noStates: HassEntities = {};

/**
 * Holds the latest Home Assistant state outside React. Home Assistant pushes
 * state changes many times a second, so components subscribe to the slice they
 * read instead of re-rendering from the top.
 */
export class HassStore extends Observable<HassState> {
  readonly connection: Connection;

  constructor(connection: Connection) {
    super({ states: noStates });
    this.connection = connection;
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
