import { joinDetails } from "@/lib/format";
import { t } from "@/lib/i18n";
import { useWeatherEntity } from "./weather-entity";
import { formatTemperature } from "./weather-format";

/** The status line of the page: "Feels like 5° · Humidity 72%". */
export function WeatherStatus() {
  const { apparent_temperature: apparent, humidity } = useWeatherEntity()?.attributes ?? {};

  return joinDetails(
    typeof apparent === "number"
      ? t({
          en: `Feels like ${formatTemperature(apparent)}`,
          it: `Percepita ${formatTemperature(apparent)}`,
        })
      : undefined,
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
  return <p className="mt-8 text-label text-ink-muted">{attribution}</p>;
}
