import type { Connection } from "home-assistant-js-websocket";
import { useConnection } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { Observable, useObservable } from "@/lib/observable";
import { Polled } from "@/lib/polled";
import { formatWholeKwh } from "./energy-format";
import { startOfDay } from "./energy-history";
import { useEnergyPreferences, type EnergyPreferences } from "./energy-preferences";

export interface ForecastHour {
  start: number;
  kwh: number;
}

/** In kWh. Undefined for a day the forecast does not reach. */
export interface SolarForecast {
  today: number | undefined;
  tomorrow: number | undefined;
  /** Today's hours, in order. The kWh of an hour are also its average kW. */
  todayByHour: ForecastHour[];
}

/** What `energy/solar_forecast` answers: for each config entry, the Wh expected in each hour. */
type ForecastAnswer = Record<string, { wh_hours?: Record<string, number> } | undefined>;

/** The forecast integrations update about once an hour. */
const forecastInterval = 30 * 60 * 1000;

function forecastEntries({ energy_sources: sources }: EnergyPreferences): string[] {
  return sources.flatMap((source) =>
    source.type === "solar" ? (source.config_entry_solar_forecast ?? []) : [],
  );
}

async function fetchForecast(connection: Connection, entries: string[]): Promise<SolarForecast> {
  const answer = await connection.sendMessagePromise<ForecastAnswer>({
    type: "energy/solar_forecast",
  });

  const hours = new Map<number, number>();
  for (const entry of entries) {
    for (const [time, wh] of Object.entries(answer[entry]?.wh_hours ?? {})) {
      const start = Date.parse(time);
      hours.set(start, (hours.get(start) ?? 0) + wh / 1000);
    }
  }

  const [today, tomorrow, after] = [0, 1, 2].map(startOfDay);
  const hoursBetween = (from: number, until: number) =>
    [...hours]
      .filter(([start]) => start >= from && start < until)
      .map(([start, kwh]) => ({ start, kwh }))
      .sort((a, b) => a.start - b.start);
  const total = (of: ForecastHour[]) =>
    of.length > 0 ? of.reduce((sum, { kwh }) => sum + kwh, 0) : undefined;

  const todayByHour = hoursBetween(today, tomorrow);
  return { today: total(todayByHour), tomorrow: total(hoursBetween(tomorrow, after)), todayByHour };
}

const noForecast = new Observable<SolarForecast | undefined>(undefined);

// Keyed by the preferences, so new ones bring a new forecast, as after a reconnect.
const stores = new WeakMap<EnergyPreferences, Polled<SolarForecast>>();

function forecastOf(
  connection: Connection,
  preferences: EnergyPreferences,
): Observable<SolarForecast | undefined> {
  const entries = forecastEntries(preferences);
  if (entries.length === 0) {
    return noForecast;
  }
  const store =
    stores.get(preferences) ??
    new Polled(() => fetchForecast(connection, entries), forecastInterval);
  stores.set(preferences, store);
  return store;
}

/**
 * The solar production expected today and tomorrow, from the forecast set on the
 * solar panels in the Energy dashboard. Undefined without one, while it loads and
 * after a failure. Every caller shares one request.
 */
export function useSolarForecast(): SolarForecast | undefined {
  const connection = useConnection();
  const preferences = useEnergyPreferences();
  return useObservable(preferences ? forecastOf(connection, preferences) : noForecast);
}

/** For example "14 kWh expected tomorrow". */
export function describeTomorrow(forecast: SolarForecast): string | undefined {
  return forecast.tomorrow === undefined
    ? undefined
    : t({
        en: `${formatWholeKwh(forecast.tomorrow)} expected tomorrow`,
        it: `Domani ${formatWholeKwh(forecast.tomorrow)} previsti`,
      });
}
