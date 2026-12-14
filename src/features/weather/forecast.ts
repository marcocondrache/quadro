import type { Connection } from "home-assistant-js-websocket";
import { useSyncExternalStore } from "react";
import { useConnection } from "@/lib/hass/hooks";
import { Observable } from "@/lib/observable";
import { useWeatherEntityId } from "./weather-entity";

/** One hour or one day of the forecast. Providers fill in what they know. */
export interface Forecast {
  datetime: string;
  condition?: string | null;
  /** The high, in a daily forecast. */
  temperature?: number | null;
  templow?: number | null;
  precipitation_probability?: number | null;
  /** In the entity's `precipitation_unit`. */
  precipitation?: number | null;
  apparent_temperature?: number | null;
  /** In the entity's `wind_speed_unit`. */
  wind_speed?: number | null;
  wind_gust_speed?: number | null;
  /** Where the wind comes from: degrees, or the letters of a compass point. */
  wind_bearing?: number | string | null;
}

type ForecastType = "hourly" | "daily";

const firstRetryDelay = 1000;
const longestRetryDelay = 30_000;

/**
 * Stays subscribed to a forecast while anything observes it. It subscribes again by
 * itself after a reconnect: a restarting Home Assistant answers before the weather
 * entity is back, and the library's own resubscription would give up there.
 */
class ForecastStore extends Observable<Forecast[] | undefined> {
  readonly #connection: Connection;
  readonly #entityId: string;
  readonly #type: ForecastType;
  #subscription: Promise<() => Promise<void>> | undefined;
  #retryDelay = firstRetryDelay;
  #retryTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(connection: Connection, entityId: string, type: ForecastType) {
    super(undefined);
    this.#connection = connection;
    this.#entityId = entityId;
    this.#type = type;
  }

  protected override onObserved() {
    this.#connection.addEventListener("ready", this.#restart);
    this.#restart();
  }

  protected override onUnobserved() {
    this.#connection.removeEventListener("ready", this.#restart);
    this.#stop();
  }

  #restart = () => {
    this.#retryDelay = firstRetryDelay;
    this.#start();
  };

  #start = () => {
    this.#stop();
    const subscription = this.#connection.subscribeMessage<{ forecast: Forecast[] | null }>(
      ({ forecast }) => this.publish(forecast ?? undefined),
      { type: "weather/subscribe_forecast", forecast_type: this.#type, entity_id: this.#entityId },
      { resubscribe: false },
    );
    this.#subscription = subscription;
    subscription.catch((error: { code?: string }) => {
      if (this.#subscription !== subscription) {
        return;
      }
      console.error(`Could not read the ${this.#type} forecast`, error);
      this.publish(undefined);
      if (error.code !== "forecast_not_supported") {
        this.#retryTimer = setTimeout(this.#start, this.#retryDelay);
        this.#retryDelay = Math.min(this.#retryDelay * 2, longestRetryDelay);
      }
    });
  };

  #stop() {
    clearTimeout(this.#retryTimer);
    // A failed subscription has nothing to end, and one that is lost is already over.
    this.#subscription?.then((unsubscribe) => unsubscribe()).catch(() => {});
    this.#subscription = undefined;
  }
}

const noForecast = new Observable<Forecast[] | undefined>(undefined);
const stores = new WeakMap<Connection, Map<string, ForecastStore>>();

function storeFor(connection: Connection, entityId: string, type: ForecastType): ForecastStore {
  const byKey = stores.get(connection) ?? new Map<string, ForecastStore>();
  stores.set(connection, byKey);

  const key = `${type} ${entityId}`;
  const store = byKey.get(key) ?? new ForecastStore(connection, entityId, type);
  byKey.set(key, store);
  return store;
}

/**
 * Reads a value from the forecast and re-renders only when it changes.
 * `read` must return a primitive or the forecast itself, as in `useHassValue`.
 */
export function useForecastValue<T>(
  type: ForecastType,
  read: (forecast: Forecast[] | undefined) => T,
): T {
  const connection = useConnection();
  const entityId = useWeatherEntityId();
  const store = entityId ? storeFor(connection, entityId, type) : noForecast;
  return useSyncExternalStore(store.subscribe, () => read(store.read()));
}

/** Undefined until Home Assistant has sent it, and when the provider has none. */
export function useForecast(type: ForecastType): Forecast[] | undefined {
  return useForecastValue(type, (forecast) => forecast);
}
