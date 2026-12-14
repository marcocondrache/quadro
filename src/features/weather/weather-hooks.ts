import { useCurrentHour } from "./current-hour";
import { useForecastValue } from "./forecast";
import { nextPrecipitation, weatherDetail } from "./forecast-readings";

/** "Rain from 18:00" or "Snow from 18:00", undefined when none is expected or it is unknown. */
export function useNextPrecipitation(): string | undefined {
  const now = useCurrentHour();
  return useForecastValue("hourly", (hours) => hours && nextPrecipitation(hours, now));
}

/** For the menu row: "High 11° · Low 2°", and from 18:00 "Rain tomorrow · 9°/3°". */
export function useWeatherDetail(): string | undefined {
  const now = useCurrentHour();
  return useForecastValue("daily", (days) => days && weatherDetail(days, now));
}
