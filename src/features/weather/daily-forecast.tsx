import { clamp } from "@ui-sdk/core/number";
import { formatWeekday } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { Chance } from "./chance";
import { ConditionGlyph } from "./condition-glyph";
import { useCurrentHour } from "./current-hour";
import { useForecast, type Forecast } from "./forecast";
import { daysFrom, startOf } from "./forecast-readings";
import { useWeatherEntityId } from "./weather-entity";
import { capitalize, formatTemperature } from "./weather-format";
import { WeatherSection } from "./weather-section";

/** The lowest and the highest temperature of the days listed. */
interface Range {
  low: number;
  high: number;
}

export function DailyForecast() {
  const forecast = useForecast("daily");
  const current = useCurrentTemperature();
  const now = useCurrentHour();
  const days = daysFrom(forecast ?? [], now).slice(0, 7);
  if (days.length === 0) {
    return null;
  }

  const temperatures = days
    .flatMap((day) => [day.templow, day.temperature])
    .filter((value) => typeof value === "number");
  const week = { low: Math.min(...temperatures), high: Math.max(...temperatures) };
  const today = new Date(now).toDateString();

  return (
    <WeatherSection title={t({ en: "Next 7 days", it: "Prossimi 7 giorni" })}>
      <ul className="mt-1">
        {days.map((day) => (
          <Day
            key={day.datetime}
            day={day}
            week={week}
            current={new Date(startOf(day)).toDateString() === today ? current : undefined}
            name={
              new Date(startOf(day)).toDateString() === today
                ? t({ en: "Today", it: "Oggi" })
                : capitalize(formatWeekday(startOf(day)))
            }
          />
        ))}
      </ul>
    </WeatherSection>
  );
}

interface DayProps {
  day: Forecast;
  week: Range;
  name: string;
  /** The temperature of the moment, marked on today's range. */
  current?: number;
}

function Day({ day, week, name, current }: DayProps) {
  const { templow: low, temperature: high } = day;

  return (
    <li className="grid grid-cols-[2.75rem_1.5rem_2.25rem_2.5rem_1fr_2.5rem] items-center gap-3 py-3 text-subtitle tabular-nums">
      <span>{name}</span>
      <ConditionGlyph condition={day.condition} />
      <Chance percent={day.precipitation_probability} />
      <span className="text-right text-ink-muted">
        <span className="sr-only">{t({ en: "Low ", it: "Minima " })}</span>
        {typeof low === "number" ? formatTemperature(low) : "–"}
      </span>
      <span aria-hidden="true" className="relative h-1 rounded-full bg-raised">
        {typeof low === "number" && typeof high === "number" && (
          <RangeBar low={low} high={high} week={week} />
        )}
        {current !== undefined && <CurrentMark degrees={current} week={week} />}
      </span>
      <span className="text-right">
        <span className="sr-only">{t({ en: "High ", it: "Massima " })}</span>
        {typeof high === "number" ? formatTemperature(high) : "–"}
      </span>
    </li>
  );
}

function positionIn(week: Range, degrees: number): number {
  // A week at a single temperature has no span to divide by.
  const span = week.high - week.low || 1;
  return clamp(((degrees - week.low) / span) * 100, 0, 100);
}

function RangeBar({ low, high, week }: Range & { week: Range }) {
  return (
    <span
      className="absolute inset-y-0 min-w-1 rounded-full bg-heat"
      style={{
        left: `${positionIn(week, low)}%`,
        width: `${positionIn(week, high) - positionIn(week, low)}%`,
      }}
    />
  );
}

function CurrentMark({ degrees, week }: { degrees: number; week: Range }) {
  return (
    <span
      className="absolute top-1/2 size-2.5 -translate-1/2 rounded-full border-2 border-canvas bg-ink"
      style={{ left: `${positionIn(week, degrees)}%` }}
    />
  );
}

function useCurrentTemperature(): number | undefined {
  const entityId = useWeatherEntityId() ?? "";
  return useHassValue(({ states }) => {
    const value: unknown = states[entityId]?.attributes.temperature;
    return typeof value === "number" ? value : undefined;
  });
}
