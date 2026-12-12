import { weatherSummary } from "./weather-conditions";
import { useWeatherEntity } from "./weather-entity";

export function WeatherLine() {
  const weather = useWeatherEntity();
  return <p className="text-detail text-ink/70">{weather && weatherSummary(weather)}</p>;
}
