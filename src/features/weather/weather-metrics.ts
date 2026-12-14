import { CloudRainIcon, type Icon, ThermometerSimpleIcon, WindIcon } from "@phosphor-icons/react";
import { formatDecimal, formatTime, formatWhole } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { hour } from "./current-hour";
import type { Forecast } from "./forecast";
import { startOf } from "./forecast-readings";
import { hourlyScale, percentScale, type HourlyScale } from "./hourly-scale";
import { isSnow } from "./weather-conditions";
import { useWeatherEntityId } from "./weather-entity";
import { capitalize, compassPoint, formatTemperature, fromHour, toHour } from "./weather-format";

export type WeatherMetric = "temperature" | "rain" | "wind";

export const weatherMetrics: Record<WeatherMetric, { label: string; icon: Icon; color: string }> = {
  temperature: {
    label: t({ en: "Temperature", it: "Temperatura" }),
    icon: ThermometerSimpleIcon,
    color: "var(--color-heat)",
  },
  rain: {
    label: t({ en: "Rain", it: "Pioggia" }),
    icon: CloudRainIcon,
    color: "var(--color-refrigerant)",
  },
  wind: { label: t({ en: "Wind", it: "Vento" }), icon: WindIcon, color: "var(--color-ink)" },
};

export interface WeatherUnits {
  wind: string;
  precipitation: string;
}

export function useWeatherUnits(): WeatherUnits {
  return {
    wind: useUnit("wind_speed_unit", "km/h"),
    precipitation: useUnit("precipitation_unit", "mm"),
  };
}

function useUnit(attribute: string, fallback: string): string {
  const entityId = useWeatherEntityId() ?? "";
  return useHassValue(({ states }) => {
    const value: unknown = states[entityId]?.attributes[attribute];
    return typeof value === "string" ? value : fallback;
  });
}

type Reading = (entry: Forecast) => number | undefined;

function reading(key: keyof Forecast): Reading {
  return (entry) => {
    const value = entry[key];
    return typeof value === "number" ? value : undefined;
  };
}

const temperature = reading("temperature");
const feelsLike = reading("apparent_temperature");
const chance = reading("precipitation_probability");
const amount = reading("precipitation");
const windSpeed = reading("wind_speed");
const gusts = reading("wind_gust_speed");

function known(hours: Forecast[], read: Reading): number[] {
  return hours.flatMap((entry) => {
    const value = read(entry);
    return value === undefined ? [] : [value];
  });
}

function hasAny(hours: Forecast[], read: Reading): boolean {
  return hours.some((entry) => read(entry) !== undefined);
}

export interface Series {
  kind: "line" | "bars";
  color: string;
  values: (number | undefined)[];
  /** Drawn dashed, behind the values. */
  secondary?: (number | undefined)[];
  scale: HourlyScale;
  formatTick: (value: number) => string;
  /** Under the highest tick. */
  unit?: string;
}

/** What the chart draws for a metric, or nothing until some hour has a value. */
export function seriesOf(
  metric: WeatherMetric,
  hours: Forecast[],
  units: WeatherUnits,
): Series | undefined {
  const { color } = weatherMetrics[metric];

  if (metric === "temperature") {
    const values = [...known(hours, temperature), ...known(hours, feelsLike)];
    return values.length === 0
      ? undefined
      : {
          kind: "line",
          color,
          values: hours.map(temperature),
          secondary: hasAny(hours, feelsLike) ? hours.map(feelsLike) : undefined,
          scale: hourlyScale(values, { fromZero: false, smallestStep: 1 }),
          formatTick: formatTemperature,
        };
  }

  if (metric === "rain") {
    if (hasAny(hours, chance)) {
      return {
        kind: "bars",
        color,
        values: hours.map(chance),
        scale: percentScale,
        formatTick: (value) => `${value}%`,
      };
    }
    const values = known(hours, amount);
    return values.length === 0
      ? undefined
      : {
          kind: "bars",
          color,
          values: hours.map(amount),
          scale: hourlyScale(values, { fromZero: true, smallestStep: 0.5 }),
          formatTick: formatAmount,
          unit: units.precipitation,
        };
  }

  const values = [...known(hours, windSpeed), ...known(hours, gusts)];
  return values.length === 0
    ? undefined
    : {
        kind: "line",
        color,
        values: hours.map(windSpeed),
        secondary: hasAny(hours, gusts) ? hours.map(gusts) : undefined,
        scale: hourlyScale(values, { fromZero: true, smallestStep: 5 }),
        formatTick: formatWhole,
        unit: units.wind,
      };
}

function formatAmount(millimetres: number): string {
  return Number.isInteger(millimetres) ? formatWhole(millimetres) : formatDecimal(millimetres);
}

export interface Figure {
  label: string;
  value: string;
  unit?: string;
  /** How the figure is drawn in the chart, as its legend. */
  swatch?: "line" | "dashed" | "bar";
}

const dash = "–";

function degreesOf(value: number | undefined): string {
  return value === undefined ? dash : formatTemperature(value);
}

function wholeOf(value: number | undefined): string {
  return value === undefined ? dash : formatWhole(value);
}

/** The readings of one hour, or of the moment. */
export function hourFigures(
  metric: WeatherMetric,
  entry: Forecast,
  hours: Forecast[],
  units: WeatherUnits,
): Figure[] {
  if (metric === "temperature") {
    return withKnown(hours, [
      [
        temperature,
        {
          label: t({ en: "Temperature", it: "Temperatura" }),
          value: degreesOf(temperature(entry)),
          swatch: "line",
        },
      ],
      [
        feelsLike,
        {
          label: t({ en: "Feels like", it: "Percepita" }),
          value: degreesOf(feelsLike(entry)),
          swatch: "dashed",
        },
      ],
    ]);
  }

  if (metric === "rain") {
    const amountValue = amount(entry);
    return withKnown(hours, [
      [
        chance,
        {
          label: t({ en: "Chance", it: "Probabilità" }),
          value: wholeOf(chance(entry)),
          unit: "%",
          swatch: "bar",
        },
      ],
      [
        amount,
        {
          label: t({ en: "Amount", it: "Quantità" }),
          value: amountValue === undefined ? dash : formatAmount(amountValue),
          unit: units.precipitation,
          swatch: hasAny(hours, chance) ? undefined : "bar",
        },
      ],
    ]);
  }

  const direction = compassPoint(entry.wind_bearing);
  return withKnown(hours, [
    [
      windSpeed,
      {
        label: t({ en: "Wind", it: "Vento" }),
        value: wholeOf(windSpeed(entry)),
        unit: [units.wind, direction].filter(Boolean).join(" "),
        swatch: "line",
      },
    ],
    [
      gusts,
      {
        label: t({ en: "Gusts", it: "Raffiche" }),
        value: wholeOf(gusts(entry)),
        unit: units.wind,
        swatch: "dashed",
      },
    ],
  ]);
}

/** The readings of a whole day. */
export function dayFigures(
  metric: WeatherMetric,
  hours: Forecast[],
  units: WeatherUnits,
): Figure[] {
  const highest = (read: Reading) => {
    const values = known(hours, read);
    return values.length === 0 ? undefined : Math.max(...values);
  };

  if (metric === "temperature") {
    const temperatures = known(hours, temperature);
    return [
      {
        label: t({ en: "High", it: "Massima" }),
        value: degreesOf(highest(temperature)),
        swatch: "line",
      },
      {
        label: t({ en: "Low", it: "Minima" }),
        value: degreesOf(temperatures.length === 0 ? undefined : Math.min(...temperatures)),
      },
    ];
  }

  if (metric === "rain") {
    const amounts = known(hours, amount);
    return withKnown(hours, [
      [
        chance,
        {
          label: t({ en: "Highest chance", it: "Probabilità massima" }),
          value: wholeOf(highest(chance)),
          unit: "%",
          swatch: "bar",
        },
      ],
      [
        amount,
        {
          label: t({ en: "Total", it: "Totale" }),
          value: formatAmount(amounts.reduce((sum, value) => sum + value, 0)),
          unit: units.precipitation,
          swatch: hasAny(hours, chance) ? undefined : "bar",
        },
      ],
    ]);
  }

  return withKnown(hours, [
    [
      windSpeed,
      {
        label: t({ en: "Strongest wind", it: "Vento massimo" }),
        value: wholeOf(highest(windSpeed)),
        unit: units.wind,
        swatch: "line",
      },
    ],
    [
      gusts,
      {
        label: t({ en: "Strongest gusts", it: "Raffiche massime" }),
        value: wholeOf(highest(gusts)),
        unit: units.wind,
        swatch: "dashed",
      },
    ],
  ]);
}

/** Leaves out what the provider doesn't forecast, but keeps the first figure. */
function withKnown(hours: Forecast[], figures: [Reading, Figure][]): Figure[] {
  return figures
    .filter(([read], index) => index === 0 || hasAny(hours, read))
    .map(([, figure]) => figure);
}

/** From this chance on, or this amount when there is no chance, an hour counts as wet. */
const wetChance = 50;
const wetAmount = 0.2;

function isWet(entry: Forecast): boolean {
  const percent = chance(entry);
  return percent === undefined ? (amount(entry) ?? 0) >= wetAmount : percent >= wetChance;
}

/** "Rain from 18:00 to 23:00", for the first wet hours shown. */
export function rainSummary(hours: Forecast[]): string {
  const first = hours.findIndex(isWet);
  if (first === -1) {
    return t({ en: "No rain expected", it: "Nessuna pioggia prevista" });
  }
  const dry = hours.findIndex((entry, index) => index > first && !isWet(entry));
  const name = isSnow(hours[first].condition)
    ? t({ en: "Snow", it: "Neve" })
    : t({ en: "Rain", it: "Pioggia" });
  const start = fromHour(startOf(hours[first]));
  // Without a dry hour after it, the hours shown end before the rain does.
  const end = dry === -1 ? undefined : toHour(startOf(hours[dry - 1]) + hour);
  return capitalize([name, start, end].filter(Boolean).join(" "));
}

/** "Strongest 32 km/h at 15:00". */
export function windSummary(hours: Forecast[], units: WeatherUnits): string | undefined {
  const strongest = hours.reduce<Forecast | undefined>(
    (best, entry) => ((windSpeed(entry) ?? -1) > ((best && windSpeed(best)) ?? -1) ? entry : best),
    undefined,
  );
  const speed = strongest && windSpeed(strongest);
  if (!strongest || speed === undefined) {
    return undefined;
  }
  const value = `${formatWhole(speed)} ${units.wind}`;
  const time = formatTime(startOf(strongest));
  return t({ en: `Strongest ${value} at ${time}`, it: `Più forte ${value} alle ${time}` });
}

const sixteenPoints = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];

/** Where the wind comes from, in degrees, from either form a provider sends. */
export function bearingDegrees(bearing: Forecast["wind_bearing"]): number | undefined {
  if (typeof bearing === "number") {
    return bearing;
  }
  const index = typeof bearing === "string" ? sixteenPoints.indexOf(bearing) : -1;
  return index === -1 ? undefined : index * 22.5;
}
