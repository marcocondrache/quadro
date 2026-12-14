import {
  createConnection,
  createLongLivedTokenAuth,
  getUser,
  subscribeEntities,
} from "home-assistant-js-websocket";
import { HassStore } from "./store";

/** Connects to Home Assistant's websocket API with a long-lived access token. */
export async function connectDirect(hassUrl: string, token: string): Promise<HassStore> {
  const connection = await createConnection({
    auth: createLongLivedTokenAuth(hassUrl, token),
  });

  const store = new HassStore(connection);
  subscribeEntities(connection, (states) => store.update({ states }));
  store.update({ user: await getUser(connection) });

  return store;
}
