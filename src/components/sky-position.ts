import type { HassEntity } from "home-assistant-js-websocket";

export interface SkyState {
  /** From 0 at night to 1 during the day. */
  daylight: number;
  /** From 0 to 1 around sunrise and sunset, when the horizon turns warm. */
  dusk: number;
  body: "sun" | "moon";
  /** Where the sun or the moon is over the house, as fractions of the picture. */
  x: number;
  y: number;
  /** Fades the sun and the moon where they rise and set. */
  visibility: number;
  /** From 0 at new moon through 0.5 at full moon to 1. */
  moonPhase: number;
}

const hour = 3_600_000;
const day = 24 * hour;

const newMoon = Date.UTC(2000, 0, 6, 18, 14);
const lunarMonth = 29.530588853 * day;

/**
 * Places the sun on an arc that goes from sunrise to sunset, and the moon on the
 * same arc from sunset to sunrise. It shows the time of day, not the real position.
 */
export function skyAt(sun: HassEntity): SkyState {
  const { elevation, next_noon, next_setting, next_midnight, next_rising } = sun.attributes;
  const now = Date.parse(sun.last_updated);
  const isDay = sun.state === "above_horizon";
  const progress = isDay
    ? arcProgress(now, Date.parse(next_noon), Date.parse(next_setting))
    : arcProgress(now, Date.parse(next_midnight), Date.parse(next_rising));
  const height = Math.sin(Math.PI * progress);

  return {
    daylight: clamp((elevation + 6) / 12),
    dusk: clamp(1 - Math.abs(elevation) / 10),
    body: isDay ? "sun" : "moon",
    x: 0.04 + 0.92 * progress,
    y: 0.46 - 0.33 * Math.sqrt(height),
    visibility: clamp(height * 12),
    moonPhase: ((now - newMoon) % lunarMonth) / lunarMonth,
  };
}

/** How far `now` is, from 0 to 1, along an arc known by its middle and its end. */
function arcProgress(now: number, nextMiddle: number, end: number): number {
  // After the middle has passed, Home Assistant gives the one of the following day.
  const middle = nextMiddle - now > 12 * hour ? nextMiddle - day : nextMiddle;
  return clamp(0.5 + (now - middle) / (2 * (end - middle)));
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}
