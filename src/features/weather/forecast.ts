import { skipToken, useQuery } from "@tanstack/react-query";
import { useConnection } from "@/lib/hass/hooks";
import { keepTrying, subscribed } from "@/lib/hass/queries";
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

type ForecastEvent = { forecast: Forecast[] | null };

/** A restarting Home Assistant answers before its weather entity is back, so it is asked again. */
function retryForecast(failures: number, error: Error & { code?: string }): boolean {
  return error.code !== "forecast_not_supported" && keepTrying(failures, error);
}

/**
 * Reads a value from the forecast and re-renders only when it changes. Undefined until
 * Home Assistant has sent it, and when the provider has none.
 */
export function useForecastValue<T>(
  type: ForecastType,
  read: (forecast: Forecast[]) => T,
): T | undefined {
  const connection = useConnection();
  const entityId = useWeatherEntityId();
  const { data } = useQuery({
    queryKey: ["forecast", entityId, type],
    queryFn: entityId
      ? subscribed<ForecastEvent, Forecast[] | null>(
          connection,
          { type: "weather/subscribe_forecast", forecast_type: type, entity_id: entityId },
          null,
          (_, { forecast }) => forecast,
        )
      : skipToken,
    select: (forecast) => (forecast ? read(forecast) : undefined),
    retry: retryForecast,
  });
  return data;
}

export function useForecast(type: ForecastType): Forecast[] | undefined {
  return useForecastValue(type, (forecast) => forecast);
}
