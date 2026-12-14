import { formatTime } from "@/lib/format";
import { t } from "@/lib/i18n";
import { Chance } from "./chance";
import { ConditionGlyph } from "./condition-glyph";
import { useCurrentHour } from "./current-hour";
import { useForecast } from "./forecast";
import { hoursFrom, startOf } from "./forecast-readings";
import { formatTemperature } from "./weather-format";

/** One column for each of the coming hours. It scrolls when they don't all fit. */
export function HourlyForecast({ hours = 24 }: { hours?: number }) {
  const forecast = useForecast("hourly");
  const now = useCurrentHour();
  const upcoming = hoursFrom(forecast ?? [], now).slice(0, hours);
  if (upcoming.length === 0) {
    return null;
  }

  return (
    <ol className="grid auto-cols-[minmax(3.5rem,1fr)] grid-flow-col overflow-x-auto text-center tabular-nums">
      {upcoming.map((entry) => (
        <li key={entry.datetime} className="flex flex-col items-center gap-2">
          <span className="text-detail text-ink-muted">
            {startOf(entry) === now ? t({ en: "Now", it: "Ora" }) : formatTime(startOf(entry))}
          </span>
          <ConditionGlyph condition={entry.condition} />
          <span>
            <span className="block text-subtitle">
              {typeof entry.temperature === "number" ? formatTemperature(entry.temperature) : "–"}
            </span>
            <Chance percent={entry.precipitation_probability} />
          </span>
        </li>
      ))}
    </ol>
  );
}
