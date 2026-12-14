import { useHassValue } from "@/lib/hass/hooks";
import { HourlyForecast } from "./hourly-forecast";
import { conditionLabel } from "./weather-conditions";
import { useWeatherEntityId } from "./weather-entity";
import { formatTemperature } from "./weather-format";

/** The weather of the moment and of the next 6 hours, for the overview's tile. */
export function WeatherNow() {
  return (
    <div>
      <CurrentReading />
      <div className="mt-4">
        <HourlyForecast hours={6} />
      </div>
    </div>
  );
}

function CurrentReading() {
  const entityId = useWeatherEntityId() ?? "";
  const temperature = useHassValue(({ states }) => {
    const value: unknown = states[entityId]?.attributes.temperature;
    return typeof value === "number" ? value : undefined;
  });
  const condition = useHassValue(({ states }) => conditionLabel(states[entityId]?.state));

  return (
    <p className="flex min-h-12 items-baseline gap-3">
      {temperature !== undefined && (
        <span className="text-5xl font-medium tracking-tight tabular-nums">
          {formatTemperature(temperature)}
        </span>
      )}
      <span className="text-subtitle text-ink-muted">{condition}</span>
    </p>
  );
}
