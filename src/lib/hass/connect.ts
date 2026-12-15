import {
  type Auth,
  type Connection,
  createConnection,
  subscribeEntities,
} from "home-assistant-js-websocket";
import { minute } from "@/lib/clock";
import { createHassStore, type HassStore } from "./store";

/** Opens the websocket and keeps the store filled with the state of the house. */
export async function connectHass(auth: Auth): Promise<HassStore> {
  const connection = await createConnection({ auth });

  const store = createHassStore(connection);
  // Home Assistant packs the changes of a moment together: they reach the store as one.
  subscribeEntities(connection, (states) => store.setState({ states }), { batchUpdates: true });
  followVisibility(connection);

  return store;
}

// Long enough to switch to another app and back without reconnecting.
const restAfter = 5 * minute;
// Home Assistant answers a ping at once: a socket that doesn't is gone.
const pingTimeout = 3000;

/**
 * Closes the websocket after a while in the background, as Home Assistant's own
 * frontend does, and opens it again on the way back, which sends every entity
 * afresh. A phone that put the app to sleep can also leave a socket that looks
 * open but delivers nothing: a ping finds it.
 */
function followVisibility(connection: Connection) {
  let restTimer: ReturnType<typeof setTimeout> | undefined;
  let wake: (() => void) | undefined;

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      restTimer = setTimeout(() => {
        connection.suspendReconnectUntil(new Promise<void>((resolve) => (wake = resolve)));
        connection.suspend();
      }, restAfter);
      return;
    }

    clearTimeout(restTimer);
    if (wake) {
      wake();
      wake = undefined;
    } else if (connection.connected) {
      void reconnectIfSilent(connection);
    }
  });
}

async function reconnectIfSilent(connection: Connection) {
  const timeout = new Promise<never>((_, reject) => setTimeout(reject, pingTimeout));
  try {
    await Promise.race([connection.ping(), timeout]);
  } catch {
    // A ping that failed because the socket closed already has a reconnection under way.
    if (connection.connected) {
      connection.reconnect(true);
    }
  }
}
