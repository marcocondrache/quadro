import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { formatDay, formatWeekday } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { Forecast } from "./forecast";
import { hoursFrom, startOf } from "./forecast-readings";
import { capitalize } from "./weather-format";

export interface WeatherPeriod {
  /** "next", or the midnight that starts the day. */
  value: string;
  label: string;
  hours: Forecast[];
}

export const nextHours = "next";

/** A day counts once the forecast covers it whole, 23 hours on the day the clocks go forward. */
const fullDay = 23;

/** The next 24 hours, then every later day the hourly forecast covers. */
export function weatherPeriods(forecast: Forecast[], now: number): WeatherPeriod[] {
  const upcoming = hoursFrom(forecast, now);
  const days = new Map<number, Forecast[]>();
  for (const entry of upcoming) {
    const midnight = new Date(startOf(entry)).setHours(0, 0, 0, 0);
    days.set(midnight, [...(days.get(midnight) ?? []), entry]);
  }

  const today = new Date(now).setHours(0, 0, 0, 0);
  const later = [...days].filter(
    ([midnight, hours]) => midnight > today && hours.length >= fullDay,
  );

  return [
    {
      value: nextHours,
      label: t({ en: "Next 24 hours", it: "Prossime 24 ore" }),
      hours: upcoming.slice(0, 24),
    },
    ...later.map(([midnight, hours], index) => ({
      value: String(midnight),
      label:
        index === 0 && isTomorrow(midnight, today)
          ? t({ en: "Tomorrow", it: "Domani" })
          : `${capitalize(formatWeekday(midnight))} ${formatDay(midnight)}`,
      hours,
    })),
  ];
}

function isTomorrow(midnight: number, today: number): boolean {
  const tomorrow = new Date(today);
  return tomorrow.setDate(tomorrow.getDate() + 1) === midnight;
}

interface WeatherPeriodPickerProps {
  periods: WeatherPeriod[];
  value: string;
  onChange: (period: string) => void;
}

export function WeatherPeriodPicker({ periods, value, onChange }: WeatherPeriodPickerProps) {
  return (
    <Select
      items={periods}
      value={value}
      onValueChange={(period) => {
        if (typeof period === "string") {
          onChange(period);
        }
      }}
    >
      <SelectTrigger
        aria-label={t({ en: "Period", it: "Periodo" })}
        className="h-11 min-w-0 rounded-md border-2 border-line bg-transparent px-4 text-detail"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" className="bg-raised">
        {periods.map(({ value: period, label }) => (
          <SelectItem key={period} value={period} className="min-h-11 text-detail">
            {label}
            <SelectItemIndicator />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
