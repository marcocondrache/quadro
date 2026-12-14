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
import { t } from "@/lib/i18n";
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
  sunny: { label: t({ en: "Clear", it: "Sereno" }), icon: SunIcon },
  "clear-night": { label: t({ en: "Clear", it: "Sereno" }), icon: MoonIcon },
  partlycloudy: {
    label: t({ en: "Partly cloudy", it: "Poco nuvoloso" }),
    icon: CloudSunIcon,
    clouds: 0.45,
  },
  cloudy: { label: t({ en: "Cloudy", it: "Nuvoloso" }), icon: CloudIcon, clouds: 0.9 },
  fog: { label: t({ en: "Fog", it: "Nebbia" }), icon: CloudFogIcon, clouds: 0.7, fog: 1 },
  windy: { label: t({ en: "Windy", it: "Ventoso" }), icon: WindIcon, clouds: 0.2 },
  "windy-variant": { label: t({ en: "Windy", it: "Ventoso" }), icon: WindIcon, clouds: 0.6 },
  rainy: { label: t({ en: "Rain", it: "Pioggia" }), icon: CloudRainIcon, clouds: 0.9, rain: 0.5 },
  pouring: {
    label: t({ en: "Heavy rain", it: "Pioggia forte" }),
    icon: CloudRainIcon,
    clouds: 1,
    rain: 1,
  },
  hail: { label: t({ en: "Hail", it: "Grandine" }), icon: CloudSnowIcon, clouds: 1, rain: 0.8 },
  lightning: {
    label: t({ en: "Thunderstorm", it: "Temporale" }),
    icon: CloudLightningIcon,
    clouds: 1,
    lightning: true,
  },
  "lightning-rainy": {
    label: t({ en: "Thunderstorm", it: "Temporale" }),
    icon: CloudLightningIcon,
    clouds: 1,
    rain: 0.8,
    lightning: true,
  },
  snowy: { label: t({ en: "Snow", it: "Neve" }), icon: CloudSnowIcon, clouds: 0.9, snow: 1 },
  "snowy-rainy": {
    label: t({ en: "Sleet", it: "Nevischio" }),
    icon: CloudSnowIcon,
    clouds: 0.9,
    rain: 0.4,
    snow: 0.5,
  },
  exceptional: {
    label: t({ en: "Exceptional conditions", it: "Condizioni eccezionali" }),
    icon: WarningIcon,
    clouds: 0.8,
  },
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

/** For example "Partly cloudy · 8°". */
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
