import type { Connection, HassEntities, HassUser } from "home-assistant-js-websocket";
import { Observable } from "@/lib/observable";

export interface HassState {
  states: HassEntities;
  user: HassUser | undefined;
}

/**
 * Holds the latest Home Assistant state outside React. Home Assistant pushes
 * state changes many times a second, so components subscribe to the slice they
 * read instead of re-rendering from the top.
 */
export class HassStore extends Observable<HassState> {
  readonly connection: Connection;

  constructor(connection: Connection) {
    super({ states: {}, user: undefined });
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
