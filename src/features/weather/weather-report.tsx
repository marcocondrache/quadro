import { ArrowUpIcon } from "@phosphor-icons/react";
import { createElement, useState } from "react";
import { formatTime, formatWeekday, joinDetails } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useCurrentHour } from "./current-hour";
import { useForecast, useForecastValue, type Forecast } from "./forecast";
import { startOf, todayRange } from "./forecast-readings";
import { HourlyChart } from "./hourly-chart";
import { useIsNight } from "./night-hours";
import { conditionIcon, conditionLabel } from "./weather-conditions";
import { useWeatherEntityId } from "./weather-entity";
import { capitalize } from "./weather-format";
import {
  bearingDegrees,
  dayFigures,
  hourFigures,
  rainSummary,
  seriesOf,
  useWeatherUnits,
  weatherMetrics,
  windSummary,
  type Figure,
  type WeatherMetric,
} from "./weather-metrics";
import { WeatherMetricPicker } from "./weather-metric-picker";
import { nextHours, weatherPeriods, WeatherPeriodPicker } from "./weather-period-picker";

/** One metric over the next hours or a later day, or at the hour selected in its chart. */
export function WeatherReport() {
  const [metric, setMetric] = useState<WeatherMetric>("temperature");
  const [periodValue, setPeriodValue] = useState(nextHours);
  const [selected, setSelected] = useState<number>();
  const forecast = useForecast("hourly");
  const now = useCurrentHour();
  const units = useWeatherUnits();
  const isNight = useIsNight();

  const periods = weatherPeriods(forecast ?? [], now);
  // A day leaves the list once it has begun, and the next hours take its place.
  const period = periods.find(({ value }) => value === periodValue) ?? periods[0];
  const { hours } = period;
  const isNext = period.value === nextHours;
  const current = useCurrentConditions(hours[0]);
  const entry = selected === undefined ? undefined : hours[selected];
  const { color, label: metricLabel } = weatherMetrics[metric];

  const figures = entry
    ? hourFigures(metric, entry, hours, units)
    : isNext
      ? hourFigures(metric, current, hours, units)
      : dayFigures(metric, hours, units);

  const describe = (index: number) => {
    const hour = hours[index];
    const readings = hourFigures(metric, hour, hours, units).map(
      ({ label, value, unit }) => `${label} ${value}${unit ? ` ${unit}` : ""}`,
    );
    return joinDetails(hourTitle(startOf(hour), now), conditionLabel(hour.condition), ...readings);
  };

  const choosePeriod = (value: string) => {
    setPeriodValue(value);
    setSelected(undefined);
  };

  const title = entry
    ? hourTitle(startOf(entry), now)
    : isNext
      ? t({ en: "Now", it: "Ora" })
      : period.label;

  return (
    <div className="mt-6 md:max-w-4xl">
      <WeatherMetricPicker value={metric} onChange={setMetric} />

      <div className="mt-8 flex min-h-11 items-center justify-between gap-4">
        <h2 className="text-subtitle whitespace-nowrap tabular-nums">{title}</h2>
        {periods.length > 1 && (
          <WeatherPeriodPicker periods={periods} value={period.value} onChange={choosePeriod} />
        )}
      </div>

      <dl className="mt-3 flex gap-8">
        {figures.map((figure) => (
          <FigureReading key={figure.label} figure={figure} color={color} />
        ))}
      </dl>

      {entry ? (
        <Summary condition={entry.condition} />
      ) : metric === "temperature" ? (
        <TemperatureSummary
          condition={current.condition}
          day={isNext ? undefined : startOf(hours[0])}
          now={now}
        />
      ) : (
        <Summary text={metric === "rain" ? rainSummary(hours) : windSummary(hours, units)} />
      )}

      <HourlyChart
        hours={hours}
        series={seriesOf(metric, hours, units)}
        marker={metric === "wind" ? WindArrow : ConditionMarker}
        isNight={isNight}
        label={`${metricLabel}, ${period.label.toLowerCase()}`}
        selected={entry && selected}
        onSelect={setSelected}
        describe={describe}
      />
    </div>
  );
}

function FigureReading({ figure, color }: { figure: Figure; color: string }) {
  const { label, value, unit, swatch } = figure;

  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-2 text-detail whitespace-nowrap text-ink-muted">
        {swatch && <Swatch kind={swatch} color={color} />}
        {label}
      </dt>
      <dd className="mt-1 text-[2rem]/10 font-medium tracking-tight whitespace-nowrap tabular-nums md:text-5xl">
        {value}
        {unit && (
          <span className="ml-1.5 text-detail text-ink-muted md:ml-2 md:text-row">{unit}</span>
        )}
      </dd>
    </div>
  );
}

const swatchShapes = {
  line: "w-3.5 border-t-2",
  dashed: "w-3.5 border-t-2 border-dashed",
  bar: "size-2.5 rounded-xs border-5",
};

function Swatch({ kind, color }: { kind: keyof typeof swatchShapes; color: string }) {
  return <span aria-hidden="true" className={swatchShapes[kind]} style={{ borderColor: color }} />;
}

function Summary({ condition, text }: { condition?: string | null; text?: string }) {
  const icon = conditionIcon(condition);

  return (
    // The height holds the line until the forecast arrives.
    <p className="mt-3 flex min-h-[1lh] items-center gap-2 text-detail text-ink-muted tabular-nums">
      {icon && createElement(icon, { weight: "fill", className: "size-5", "aria-hidden": true })}
      {joinDetails(conditionLabel(condition), text)}
    </p>
  );
}

interface TemperatureSummaryProps {
  /** The condition of the moment. */
  condition: string | null | undefined;
  /** The midnight that starts a later day, or undefined for the next hours. */
  day: number | undefined;
  now: number;
}

/** The condition and today's range, or the condition the daily forecast gives a later day. */
function TemperatureSummary({ condition, day, now }: TemperatureSummaryProps) {
  const range = useForecastValue("daily", (days) =>
    day === undefined && days ? todayRange(days, now) : undefined,
  );
  const dayCondition = useForecastValue("daily", (days) =>
    day === undefined ? undefined : days?.find((entry) => sameDay(startOf(entry), day))?.condition,
  );
  return <Summary condition={day === undefined ? condition : dayCondition} text={range} />;
}

function ConditionMarker(entry: Forecast) {
  const icon = conditionIcon(entry.condition);
  return icon && createElement(icon, { weight: "fill", className: "size-6" });
}

/** Points where the wind blows to, the way it moves the trees. */
function WindArrow(entry: Forecast) {
  const bearing = bearingDegrees(entry.wind_bearing);
  return (
    bearing !== undefined && (
      <ArrowUpIcon
        weight="bold"
        className="size-6 p-0.5"
        style={{ transform: `rotate(${bearing + 180}deg)` }}
      />
    )
  );
}

function useNumberAttribute(entityId: string, attribute: string): number | undefined {
  return useHassValue(({ states }) => {
    const value: unknown = states[entityId]?.attributes[attribute];
    return typeof value === "number" ? value : undefined;
  });
}

/** What the weather entity says now, over the forecast of the current hour. */
function useCurrentConditions(currentHour: Forecast | undefined): Forecast {
  const entityId = useWeatherEntityId() ?? "";
  const condition = useHassValue(({ states }) => states[entityId]?.state);
  const temperature = useNumberAttribute(entityId, "temperature");
  const feelsLike = useNumberAttribute(entityId, "apparent_temperature");
  const windSpeed = useNumberAttribute(entityId, "wind_speed");
  const gusts = useNumberAttribute(entityId, "wind_gust_speed");
  const bearing = useHassValue(({ states }) => {
    const value: unknown = states[entityId]?.attributes.wind_bearing;
    return typeof value === "number" || typeof value === "string" ? value : undefined;
  });

  return {
    ...currentHour,
    datetime: currentHour?.datetime ?? "",
    condition: condition ?? currentHour?.condition,
    temperature: temperature ?? currentHour?.temperature,
    apparent_temperature: feelsLike ?? currentHour?.apparent_temperature,
    wind_speed: windSpeed ?? currentHour?.wind_speed,
    wind_gust_speed: gusts ?? currentHour?.wind_gust_speed,
    wind_bearing: bearing ?? currentHour?.wind_bearing,
  };
}

function sameDay(first: number, second: number): boolean {
  return new Date(first).toDateString() === new Date(second).toDateString();
}

/** "Now", "14:00", "Tomorrow 03:00", or "Wed 03:00" on a later day. */
function hourTitle(start: number, now: number): string {
  if (start === now) {
    return t({ en: "Now", it: "Ora" });
  }
  const time = formatTime(start);
  if (sameDay(start, now)) {
    return time;
  }
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return sameDay(start, tomorrow.getTime())
    ? t({ en: `Tomorrow ${time}`, it: `Domani ${time}` })
    : `${capitalize(formatWeekday(start))} ${time}`;
}
