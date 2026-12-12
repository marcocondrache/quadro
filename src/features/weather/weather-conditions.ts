import type { HassEntity } from "home-assistant-js-websocket";
import { joinDetails } from "@/lib/format";

/** What to draw, with every amount from 0 to 1. */
export interface Weather {
  clouds: number;
  rain: number;
  snow: number;
  fog: number;
  lightning: boolean;
}

export const clearWeather: Weather = { clouds: 0, rain: 0, snow: 0, fog: 0, lightning: false };

interface Condition extends Partial<Weather> {
  label: string;
}

/** The conditions a Home Assistant weather entity can have. */
const conditions: Record<string, Condition> = {
  sunny: { label: "Sereno" },
  "clear-night": { label: "Sereno" },
  partlycloudy: { label: "Poco nuvoloso", clouds: 0.45 },
  cloudy: { label: "Nuvoloso", clouds: 0.9 },
  fog: { label: "Nebbia", clouds: 0.7, fog: 1 },
  windy: { label: "Ventoso", clouds: 0.2 },
  "windy-variant": { label: "Ventoso", clouds: 0.6 },
  rainy: { label: "Pioggia", clouds: 0.9, rain: 0.5 },
  pouring: { label: "Pioggia forte", clouds: 1, rain: 1 },
  hail: { label: "Grandine", clouds: 1, rain: 0.8 },
  lightning: { label: "Temporale", clouds: 1, lightning: true },
  "lightning-rainy": { label: "Temporale", clouds: 1, rain: 0.8, lightning: true },
  snowy: { label: "Neve", clouds: 0.9, snow: 1 },
  "snowy-rainy": { label: "Nevischio", clouds: 0.9, rain: 0.4, snow: 0.5 },
  exceptional: { label: "Condizioni eccezionali", clouds: 0.8 },
};

export function weatherOf(entity: HassEntity): Weather {
  const { label: _, ...condition } = conditions[entity.state] ?? conditions.sunny;
  const weather = { ...clearWeather, ...condition };
  const coverage: unknown = entity.attributes.cloud_coverage;
  const falling = weather.rain > 0 || weather.snow > 0;

  // The measured coverage is finer than the condition, but rain needs its clouds.
  if (typeof coverage === "number" && !falling) {
    weather.clouds = coverage / 100;
  }
  return weather;
}

/** For example "Poco nuvoloso · 8°". */
export function weatherSummary(entity: HassEntity): string | undefined {
  const label = conditions[entity.state]?.label;
  const temperature: unknown = entity.attributes.temperature;
  if (!label) {
    return undefined;
  }
  return joinDetails(
    label,
    typeof temperature === "number" ? `${Math.round(temperature)}°` : undefined,
  );
}
