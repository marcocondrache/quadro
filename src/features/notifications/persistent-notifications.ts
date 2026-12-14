import type { Connection } from "home-assistant-js-websocket";
import { useConnection } from "@/lib/hass/hooks";
import { Observable, useObservable } from "@/lib/observable";

export interface PersistentNotification {
  notification_id: string;
  title?: string | null;
  /** Markdown. */
  message?: string;
  created_at?: string;
}

interface NotificationsEvent {
  /** "current" carries all of them, the others only those that changed. */
  type: "current" | "added" | "updated" | "removed";
  notifications: Record<string, PersistentNotification>;
}

/** Null once Home Assistant has refused to tell. */
type Notifications = PersistentNotification[] | null | undefined;

/** Follows the persistent notifications while anything is subscribed. Newest first. */
class NotificationsStore extends Observable<Notifications> {
  readonly #connection: Connection;
  readonly #byId = new Map<string, PersistentNotification>();
  #subscription: Promise<() => Promise<void>> | undefined;

  constructor(connection: Connection) {
    super(undefined);
    this.#connection = connection;
  }

  protected override onObserved() {
    this.#connection.addEventListener("ready", this.#retry);
    this.#subscribe();
  }

  protected override onUnobserved() {
    this.#connection.removeEventListener("ready", this.#retry);
    void this.#subscription?.then(
      (unsubscribe) => unsubscribe(),
      () => undefined,
    );
    this.#subscription = undefined;
  }

  // The connection renews by itself the subscriptions that succeeded.
  #retry = () => {
    if (!this.#subscription) {
      this.#subscribe();
    }
  };

  #subscribe() {
    const subscription = this.#connection.subscribeMessage<NotificationsEvent>(this.#apply, {
      type: "persistent_notification/subscribe",
    });
    this.#subscription = subscription;
    subscription.catch((error: unknown) => {
      console.error("Could not read the notifications", error);
      if (this.#subscription === subscription) {
        this.#subscription = undefined;
        this.publish(null);
      }
    });
  }

  #apply = ({ type, notifications }: NotificationsEvent) => {
    if (type === "current") {
      this.#byId.clear();
    }
    for (const [id, notification] of Object.entries(notifications)) {
      if (type === "removed") {
        this.#byId.delete(id);
      } else {
        this.#byId.set(id, notification);
      }
    }
    this.publish(
      [...this.#byId.values()].sort((a, b) =>
        (b.created_at ?? "").localeCompare(a.created_at ?? ""),
      ),
    );
  };
}

const stores = new WeakMap<Connection, NotificationsStore>();

function storeFor(connection: Connection): NotificationsStore {
  const store = stores.get(connection) ?? new NotificationsStore(connection);
  stores.set(connection, store);
  return store;
}

/** Undefined until Home Assistant answers, null if it won't. All callers share one subscription. */
export function usePersistentNotifications(): Notifications {
  return useObservable(storeFor(useConnection()));
}
