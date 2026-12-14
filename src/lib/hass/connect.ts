import {
  type Auth,
  createConnection,
  getUser,
  subscribeEntities,
} from "home-assistant-js-websocket";
import { HassStore } from "./store";

/** Opens the websocket and keeps the store filled with the state of the house. */
export async function connectHass(auth: Auth): Promise<HassStore> {
  const connection = await createConnection({ auth });

  const store = new HassStore(connection);
  subscribeEntities(connection, (states) => store.update({ states }));
  store.update({ user: await getUser(connection) });

  return store;
}
