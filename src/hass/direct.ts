import {
  callService,
  createConnection,
  createLongLivedTokenAuth,
  getUser,
  subscribeEntities,
} from "home-assistant-js-websocket";
import { HassStore } from "./store";

/** Connects straight to Home Assistant, for running nido outside the frontend. */
export async function connectDirect(hassUrl: string, token: string): Promise<HassStore> {
  const connection = await createConnection({
    auth: createLongLivedTokenAuth(hassUrl, token),
  });

  const store = new HassStore(connection, {
    callService: (domain, service, data, target) =>
      callService(connection, domain, service, data, target),
    openMoreInfo: (entityId) => {
      console.info(`more-info for ${entityId} only opens inside Home Assistant`);
    },
    toggleMenu: () => {},
  });

  subscribeEntities(connection, (states) => store.update({ states }));
  store.update({ user: await getUser(connection) });

  return store;
}
