import {
  CloudFogIcon,
  CloudIcon,
  CloudLightningIcon,
  CloudRainIcon,
  CloudSnowIcon,
  CloudSunIcon,
  type Icon,
  MoonIcon,
  SunIcon,
  WarningIcon,
  WindIcon,
} from "@phosphor-icons/react";
import type { HassEntity } from "home-assistant-js-websocket";
import { joinDetails } from "@/lib/format";
import { formatTemperature } from "./weather-format";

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
  icon: Icon;
}

/** The conditions a Home Assistant weather entity can have. */
const conditions: Record<string, Condition> = {
  sunny: { label: "Sereno", icon: SunIcon },
  "clear-night": { label: "Sereno", icon: MoonIcon },
  partlycloudy: { label: "Poco nuvoloso", icon: CloudSunIcon, clouds: 0.45 },
  cloudy: { label: "Nuvoloso", icon: CloudIcon, clouds: 0.9 },
  fog: { label: "Nebbia", icon: CloudFogIcon, clouds: 0.7, fog: 1 },
  windy: { label: "Ventoso", icon: WindIcon, clouds: 0.2 },
  "windy-variant": { label: "Ventoso", icon: WindIcon, clouds: 0.6 },
  rainy: { label: "Pioggia", icon: CloudRainIcon, clouds: 0.9, rain: 0.5 },
  pouring: { label: "Pioggia forte", icon: CloudRainIcon, clouds: 1, rain: 1 },
  hail: { label: "Grandine", icon: CloudSnowIcon, clouds: 1, rain: 0.8 },
  lightning: { label: "Temporale", icon: CloudLightningIcon, clouds: 1, lightning: true },
  "lightning-rainy": {
    label: "Temporale",
    icon: CloudLightningIcon,
    clouds: 1,
    rain: 0.8,
    lightning: true,
  },
  snowy: { label: "Neve", icon: CloudSnowIcon, clouds: 0.9, snow: 1 },
  "snowy-rainy": { label: "Nevischio", icon: CloudSnowIcon, clouds: 0.9, rain: 0.4, snow: 0.5 },
  exceptional: { label: "Condizioni eccezionali", icon: WarningIcon, clouds: 0.8 },
};

export function conditionLabel(condition: string | null | undefined): string | undefined {
  return conditions[condition ?? ""]?.label;
}

export function conditionIcon(condition: string | null | undefined): Icon | undefined {
  return conditions[condition ?? ""]?.icon;
}

export function isSnow(condition: string | null | undefined): boolean {
  return (conditions[condition ?? ""]?.snow ?? 0) > 0;
}

export function weatherOf(entity: HassEntity): Weather {
  const { label: _, icon: _icon, ...condition } = conditions[entity.state] ?? conditions.sunny;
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
  const label = conditionLabel(entity.state);
  const temperature: unknown = entity.attributes.temperature;
  if (!label) {
    return undefined;
  }
  return joinDetails(
    label,
    typeof temperature === "number" ? formatTemperature(temperature) : undefined,
  );
}
