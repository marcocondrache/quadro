import { joinDetails } from "@/lib/format";
import { t } from "@/lib/i18n";
import { hour } from "./current-hour";
import type { Forecast } from "./forecast";
import { conditionLabel, isSnow } from "./weather-conditions";
import { capitalize, formatTemperature, fromHour, toHour } from "./weather-format";

/** From this chance on, an hour counts as one with rain or snow. */
const wetChance = 50;

/** From this hour, the day's range gives way to tomorrow's weather. */
const eveningHour = 18;

const night = { from: 20, until: 8 };

export function startOf(forecast: Forecast): number {
  return Date.parse(forecast.datetime);
}

export function hoursFrom(forecast: Forecast[], now: number): Forecast[] {
  return forecast.filter((entry) => startOf(entry) >= now);
}

export function daysFrom(forecast: Forecast[], now: number): Forecast[] {
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  return forecast.filter((entry) => startOf(entry) >= midnight);
}

function isSameDay(first: number, second: number): boolean {
  return new Date(first).toDateString() === new Date(second).toDateString();
}

function dayAfter(timestamp: number): number {
  const date = new Date(timestamp);
  return date.setDate(date.getDate() + 1);
}

function isWet({ precipitation_probability: chance }: Forecast): boolean {
  return typeof chance === "number" && chance >= wetChance;
}

function precipitationName({ condition }: Forecast): string {
  return isSnow(condition) ? t({ en: "Snow", it: "Neve" }) : t({ en: "Rain", it: "Pioggia" });
}

/** "Rain from 18:00", for the first wet hour among the next 12. */
export function nextPrecipitation(forecast: Forecast[], now: number): string | undefined {
  const wet = hoursFrom(forecast, now).slice(0, 12).find(isWet);
  return wet && `${precipitationName(wet)} ${fromHour(startOf(wet))}`;
}

/** The first run of wet hours that starts within a day, for example "From 18:00 to 23:00". */
export function wetStretch(forecast: Forecast[], now: number) {
  const hours = hoursFrom(forecast, now);
  const first = hours.findIndex((entry) => startOf(entry) < now + 24 * hour && isWet(entry));
  if (first === -1) {
    return undefined;
  }

  const start = startOf(hours[first]);
  const dry = hours.findIndex((entry, index) => index > first && !isWet(entry));
  // Without a dry hour after it, the forecast ends before the rain does.
  const end = dry === -1 ? undefined : toHour(startOf(hours[dry - 1]) + hour);
  const range = end ? `${fromHour(start)} ${end}` : fromHour(start);

  return {
    snow: isSnow(hours[first].condition),
    title: precipitationName(hours[first]),
    detail: capitalize(
      isSameDay(start, now) ? range : t({ en: `tomorrow ${range}`, it: `domani ${range}` }),
    ),
  };
}

/** The lowest temperature of the coming night, or of what is left of this one. */
export function nightLow(forecast: Forecast[], now: number): number | undefined {
  const morning = new Date(now);
  if (morning.getHours() >= night.until) {
    morning.setDate(morning.getDate() + 1);
  }
  const until = morning.setHours(night.until, 0, 0, 0);
  const evening = new Date(until);
  evening.setDate(evening.getDate() - 1);
  const from = Math.max(now, evening.setHours(night.from, 0, 0, 0));

  // A forecast that stops in the middle of the night may miss its coldest hours.
  const reachesMorning = forecast.some((entry) => startOf(entry) >= until - hour);
  const temperatures = forecast.flatMap((entry) => {
    const start = startOf(entry);
    const isTonight = start >= from && start < until;
    return isTonight && typeof entry.temperature === "number" ? [entry.temperature] : [];
  });

  return reachesMorning && temperatures.length > 0 ? Math.min(...temperatures) : undefined;
}

function degrees(value: number | null | undefined): string | undefined {
  return typeof value === "number" ? formatTemperature(value) : undefined;
}

/** "High 11° · Low 2°" for today. */
export function todayRange(days: Forecast[], now: number): string | undefined {
  const today = days.find((entry) => isSameDay(startOf(entry), now));
  const high = degrees(today?.temperature);
  const low = degrees(today?.templow);
  return (
    joinDetails(
      high && t({ en: `High ${high}`, it: `Max ${high}` }),
      low && t({ en: `Low ${low}`, it: `Min ${low}` }),
    ) || undefined
  );
}

/** "Rain tomorrow · 9°/3°". */
function tomorrowSummary(days: Forecast[], now: number): string | undefined {
  const tomorrow = days.find((entry) => isSameDay(startOf(entry), dayAfter(now)));
  if (!tomorrow) {
    return undefined;
  }
  const label = conditionLabel(tomorrow.condition);
  const range = [degrees(tomorrow.temperature), degrees(tomorrow.templow)]
    .filter((value) => value !== undefined)
    .join("/");
  const summary = label
    ? t({ en: `${label} tomorrow`, it: `Domani ${label.toLowerCase()}` })
    : t({ en: "Tomorrow", it: "Domani" });
  return joinDetails(summary, range || undefined);
}

/** Today's range during the day, tomorrow's weather in the evening. */
export function weatherDetail(days: Forecast[], now: number): string | undefined {
  const isEvening = new Date(now).getHours() >= eveningHour;
  return isEvening ? tomorrowSummary(days, now) : todayRange(days, now);
}
