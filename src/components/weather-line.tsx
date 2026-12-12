import { useWeatherEntity } from "@/lib/hass/weather";
import { weatherSummary } from "./weather-conditions";

export function WeatherLine() {
  const weather = useWeatherEntity();
  return <p className="text-detail text-ink/70">{weather && weatherSummary(weather)}</p>;
}
