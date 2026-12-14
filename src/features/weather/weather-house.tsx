import layout from "@/assets/energy-house.json";
import dayHouse from "@/assets/energy-house-day.webp";
import nightHouse from "@/assets/energy-house-night.webp";
import { HouseScene } from "@/features/house/house-scene";
import { useCurrentHour } from "./current-hour";
import { useForecastValue } from "./forecast";
import { todayRange } from "./forecast-readings";
import { conditionLabel } from "./weather-conditions";
import { useWeatherEntity } from "./weather-entity";
import { formatTemperature } from "./weather-format";

/** The house under its sky, with the weather of the moment written on it. */
export function WeatherHouse() {
  return (
    <div className="relative mt-2 md:max-w-4xl">
      <HouseScene
        dayImage={dayHouse.src}
        nightImage={nightHouse.src}
        width={layout.width}
        height={layout.height}
        lines={null}
      >
        {null}
      </HouseScene>
      <CurrentWeather />
    </div>
  );
}

function CurrentWeather() {
  const weather = useWeatherEntity();
  const now = useCurrentHour();
  const range = useForecastValue("daily", (days) => days && todayRange(days, now));
  const temperature: unknown = weather?.attributes.temperature;

  return (
    <div className="pointer-events-none absolute top-0 left-0 tabular-nums">
      {typeof temperature === "number" && (
        <p className="text-5xl font-medium tracking-tight md:text-6xl">
          {formatTemperature(temperature)}
        </p>
      )}
      {weather && <p className="text-subtitle">{conditionLabel(weather.state)}</p>}
      {range && <p className="text-detail text-ink/70">{range}</p>}
    </div>
  );
}
