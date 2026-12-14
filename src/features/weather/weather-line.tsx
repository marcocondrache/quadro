import { weatherSummary } from "./weather-conditions";
import { useWeatherEntity } from "./weather-entity";

export function WeatherLine() {
  const weather = useWeatherEntity();
  return (
    // The height holds the line until the weather arrives.
    <p className="min-h-[1lh] text-detail text-ink/70">{weather && weatherSummary(weather)}</p>
  );
}
