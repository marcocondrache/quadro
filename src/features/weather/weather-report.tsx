import { createElement, useState, type ReactNode } from "react";
import { formatTime, joinDetails } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useCurrentHour } from "./current-hour";
import { useForecast, useForecastValue, type Forecast } from "./forecast";
import { hoursFrom, startOf, todayRange } from "./forecast-readings";
import { TemperatureChart } from "./temperature-chart";
import { conditionIcon, conditionLabel } from "./weather-conditions";
import { useWeatherEntityId } from "./weather-entity";
import { formatTemperature } from "./weather-format";

const chartHours = 24;

interface Reading {
  temperature: number | undefined;
  condition: string | null | undefined;
  chance: number | undefined;
}

/** The weather of the moment, or of the hour selected in the chart of the next 24. */
export function WeatherReport() {
  const forecast = useForecast("hourly");
  const now = useCurrentHour();
  const [selected, setSelected] = useState<number>();
  const hours = hoursFrom(forecast ?? [], now).slice(0, chartHours);
  const current = useCurrentReading(hours[0]);
  const hourSelected = selected === undefined ? undefined : hours[selected];
  const { temperature, condition, chance } = hourSelected ? readingOf(hourSelected) : current;
  const conditionText = conditionLabel(condition);
  const icon = conditionIcon(condition);

  const describe = (index: number) => {
    const entry = hours[index];
    const reading = readingOf(entry);
    return joinDetails(
      hourTitle(startOf(entry), now),
      reading.temperature === undefined ? undefined : formatTemperature(reading.temperature),
      conditionLabel(reading.condition) || undefined,
      reading.chance === undefined ? undefined : chanceText(reading.chance),
    );
  };

  return (
    <div className="mt-6 md:max-w-4xl">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 className="text-subtitle whitespace-nowrap tabular-nums">
          {hourSelected ? hourTitle(startOf(hourSelected), now) : t({ en: "Now", it: "Ora" })}
        </h2>
        {conditionText && (
          <p className="flex items-center gap-2 text-detail text-ink-muted">
            {icon &&
              createElement(icon, {
                weight: "fill",
                className: "size-5 text-ink",
                "aria-hidden": true,
              })}
            {conditionText}
          </p>
        )}
      </div>

      <dl className="mt-3 flex gap-8">
        <Figure
          label={t({ en: "Temperature", it: "Temperatura" })}
          swatch={<span className="w-3 border-t-2 border-ink" />}
        >
          {temperature === undefined ? "–" : formatTemperature(temperature)}
        </Figure>
        <Figure
          label={t({ en: "Chance of rain", it: "Probabilità di pioggia" })}
          swatch={<span className="size-2.5 rounded-xs bg-accent/70" />}
        >
          {chance === undefined ? "–" : Math.round(chance)}
          <span className="ml-1 text-detail text-ink-muted md:text-row">%</span>
        </Figure>
      </dl>

      <TodayRange now={now} />

      <TemperatureChart
        hours={hours}
        label={t({ en: "Next 24 hours", it: "Prossime 24 ore" })}
        selected={hourSelected && selected}
        onSelect={setSelected}
        describe={describe}
      />
    </div>
  );
}

function Figure({
  label,
  swatch,
  children,
}: {
  label: string;
  swatch: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-detail text-ink-muted">
        <span aria-hidden="true" className="flex">
          {swatch}
        </span>
        {label}
      </dt>
      <dd className="mt-1 text-[2rem]/10 font-medium tracking-tight whitespace-nowrap tabular-nums md:text-5xl">
        {children}
      </dd>
    </div>
  );
}

function TodayRange({ now }: { now: number }) {
  const range = useForecastValue("daily", (days) => days && todayRange(days, now));
  return (
    // The height holds the line until the forecast arrives.
    <p className="mt-3 min-h-[1lh] text-detail text-ink-muted tabular-nums">{range}</p>
  );
}

/** What the weather entity says now, with the chance of rain of the current hour. */
function useCurrentReading(currentHour: Forecast | undefined): Reading {
  const entityId = useWeatherEntityId() ?? "";
  const temperature = useHassValue(({ states }) => {
    const value: unknown = states[entityId]?.attributes.temperature;
    return typeof value === "number" ? value : undefined;
  });
  const condition = useHassValue(({ states }) => states[entityId]?.state);
  const fallback = currentHour && readingOf(currentHour);

  return {
    temperature: temperature ?? fallback?.temperature,
    condition: condition ?? fallback?.condition,
    chance: fallback?.chance,
  };
}

function readingOf({
  temperature,
  condition,
  precipitation_probability: chance,
}: Forecast): Reading {
  return {
    temperature: typeof temperature === "number" ? temperature : undefined,
    condition,
    chance: typeof chance === "number" ? chance : undefined,
  };
}

function chanceText(chance: number): string {
  const percent = Math.round(chance);
  return t({ en: `${percent}% chance of rain`, it: `${percent}% di probabilità di pioggia` });
}

/** "14:00", or "Tomorrow 03:00" past midnight. */
function hourTitle(start: number, now: number): string {
  if (start === now) {
    return t({ en: "Now", it: "Ora" });
  }
  const isToday = new Date(start).toDateString() === new Date(now).toDateString();
  const time = formatTime(start);
  return isToday ? time : t({ en: `Tomorrow ${time}`, it: `Domani ${time}` });
}
