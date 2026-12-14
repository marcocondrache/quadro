import { useCurrentHour } from "./current-hour";
import { useForecastValue } from "./forecast";
import { nextPrecipitation, weatherDetail } from "./forecast-readings";

/** "Pioggia dalle 18" or "Neve dalle 18", undefined when none is expected or it is unknown. */
export function useNextPrecipitation(): string | undefined {
  const now = useCurrentHour();
  return useForecastValue("hourly", (hours) => hours && nextPrecipitation(hours, now));
}

/** For the menu row: "Max 11° · Min 2°", and from 18:00 "Domani pioggia · 9°/3°". */
export function useWeatherDetail(): string | undefined {
  const now = useCurrentHour();
  return useForecastValue("daily", (days) => days && weatherDetail(days, now));
}
