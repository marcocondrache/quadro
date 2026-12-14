import { joinDetails } from "@/lib/format";
import { t } from "@/lib/i18n";
import { useWeatherEntity } from "./weather-entity";
import { useNextPrecipitation } from "./weather-hooks";

/** The status line of the page: "Rain from 18:00 · Humidity 72%". */
export function WeatherStatus() {
  const humidity: unknown = useWeatherEntity()?.attributes.humidity;
  const precipitation = useNextPrecipitation();

  return joinDetails(
    precipitation,
    typeof humidity === "number"
      ? t({ en: `Humidity ${Math.round(humidity)}%`, it: `Umidità ${Math.round(humidity)}%` })
      : undefined,
  );
}

/** Who the forecast comes from, as the provider asks to be credited. */
export function WeatherAttribution() {
  const attribution: unknown = useWeatherEntity()?.attributes.attribution;
  if (typeof attribution !== "string") {
    return null;
  }
  return <p className="mt-10 text-label text-ink-muted">{attribution}</p>;
}
