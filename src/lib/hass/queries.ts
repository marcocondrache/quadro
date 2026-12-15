import {
  experimental_streamedQuery as streamedQuery,
  MutationCache,
  onlineManager,
  QueryCache,
  QueryClient,
} from "@tanstack/react-query";
import type { Connection, MessageBase } from "home-assistant-js-websocket";
import { minute } from "@/lib/clock";

const day = 24 * 60 * minute;

/**
 * Keeps what Home Assistant answers and what it pushes to a subscription, except the
 * entities: they change too often, and have a store of their own.
 *
 * By default an answer is asked for again on every visit and after a reconnect, and
 * shown from the cache in the meantime. A refusal is final until then, as it may come
 * from the user not being an administrator.
 */
export function createQueryClient(connection: Connection): QueryClient {
  followConnection(connection);

  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, { queryKey }) => console.error("Could not read", queryKey[0], error),
    }),
    mutationCache: new MutationCache({
      onError: (error) => console.error("Could not do what was asked", error),
    }),
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, gcTime: day },
      // A control used while the websocket is down fails at once. By default it would wait
      // and act on the reconnect, when a gate could open with nobody there.
      mutations: { networkMode: "always" },
    },
  });
}

/** Requests wait while the websocket is down, whatever the browser says of its network. */
function followConnection(connection: Connection) {
  onlineManager.setEventListener((setOnline) => {
    const update = () => setOnline(connection.connected);
    update();
    connection.addEventListener("ready", update);
    connection.addEventListener("disconnected", update);
    return () => {
      connection.removeEventListener("ready", update);
      connection.removeEventListener("disconnected", update);
    };
  });
}

/** A `retry` for what the page can't do without: logs each failure and never gives up. */
export function keepTrying(_failures: number, error: Error): true {
  console.error("Could not refresh a reading", error);
  return true;
}

/**
 * Options for a value that is fetched again and again while the page shows it. The
 * last answer stays while a newer one is on its way or failing: put the day in the key
 * of what is about today, or yesterday's would pass for it.
 */
export function polled(interval: number) {
  return {
    staleTime: interval,
    refetchInterval: interval,
    // The interval rests in the background.
    refetchOnWindowFocus: true,
    retry: keepTrying,
    retryDelay: (failures: number) => Math.min(1000 * 2 ** failures, interval),
  };
}

/**
 * A `queryFn` that stays subscribed while the page shows the query, and folds each event
 * into its data. The query subscribes again after a reconnect, keeping its data meanwhile.
 */
export function subscribed<Event, Data>(
  connection: Connection,
  message: MessageBase,
  initial: Data,
  apply: (data: Data, event: Event) => Data,
) {
  return streamedQuery<Event, Data>({
    streamFn: ({ signal }) => eventsOf<Event>(connection, message, signal),
    initialValue: initial,
    reducer: apply,
    refetchMode: "append",
  });
}

/** Ends without an error when the websocket drops, so the reconnect starts it afresh. */
async function* eventsOf<Event>(
  connection: Connection,
  message: MessageBase,
  signal: AbortSignal,
): AsyncGenerator<Event> {
  const arrived: Event[] = [];
  let ended = false;
  let wake = () => {};
  const end = () => {
    ended = true;
    wake();
  };
  signal.addEventListener("abort", end);
  connection.addEventListener("disconnected", end);

  let unsubscribe: (() => Promise<void>) | undefined;
  try {
    unsubscribe = await connection.subscribeMessage<Event>(
      (event) => {
        arrived.push(event);
        wake();
      },
      message,
      { resubscribe: false },
    );
    while (!ended) {
      if (arrived.length === 0) {
        await new Promise<void>((resolve) => (wake = resolve));
      }
      yield* arrived.splice(0);
    }
  } finally {
    signal.removeEventListener("abort", end);
    connection.removeEventListener("disconnected", end);
    // A subscription that is lost is already over.
    unsubscribe?.().catch(() => {});
  }
}
