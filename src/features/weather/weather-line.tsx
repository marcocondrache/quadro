import { joinDetails } from "@/lib/format";
import { weatherSummary } from "./weather-conditions";
import { useWeatherEntity } from "./weather-entity";
import { useNextPrecipitation } from "./weather-hooks";

export function WeatherLine() {
  const weather = useWeatherEntity();
  const precipitation = useNextPrecipitation();
  return (
    // The height holds the line until the weather arrives.
    <p className="min-h-[1lh] text-detail text-ink/70">
      {weather && joinDetails(weatherSummary(weather), precipitation)}
    </p>
  );
}
