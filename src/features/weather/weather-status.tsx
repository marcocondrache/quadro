import { joinDetails } from "@/lib/format";
import { useWeatherEntity } from "./weather-entity";
import { formatTemperature } from "./weather-format";

/** The status line of the page: "Percepita 5° · Umidità 72%". */
export function WeatherStatus() {
  const { apparent_temperature: apparent, humidity } = useWeatherEntity()?.attributes ?? {};

  return joinDetails(
    typeof apparent === "number" ? `Percepita ${formatTemperature(apparent)}` : undefined,
    typeof humidity === "number" ? `Umidità ${Math.round(humidity)}%` : undefined,
  );
}

/** Who the forecast comes from, as the provider asks to be credited. */
export function WeatherAttribution() {
  const attribution: unknown = useWeatherEntity()?.attributes.attribution;
  if (typeof attribution !== "string") {
    return null;
  }
  return <p className="mt-8 text-label text-ink-muted">{attribution}</p>;
}
