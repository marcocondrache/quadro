import { clamp } from "@ui-sdk/core/number";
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

/** The path over the house, as fractions of the picture. */
const path = {
  left: 0.03,
  right: 0.97,
  horizon: 0.46,
  /** Between the title of the page and the callouts, so that it crosses behind neither. */
  top: 0.02,
  /** The part of the day, or of the night, spent climbing and then again descending. */
  climb: 0.2,
};

/**
 * Moves the sun over the house from sunrise to sunset, and the moon along the same
 * path from sunset to sunrise. It shows the time of day, not the real position.
 */
export function skyAt(sun: HassEntity): SkyState {
  const { elevation, next_noon, next_setting, next_midnight, next_rising } = sun.attributes;
  const now = Date.parse(sun.last_updated);
  const isDay = sun.state === "above_horizon";
  const progress = isDay
    ? pathProgress(now, Date.parse(next_noon), Date.parse(next_setting))
    : pathProgress(now, Date.parse(next_midnight), Date.parse(next_rising));

  return {
    daylight: clamp((elevation + 6) / 12, 0, 1),
    dusk: clamp(1 - Math.abs(elevation) / 10, 0, 1),
    body: isDay ? "sun" : "moon",
    ...pointOnPath(progress),
    moonPhase: ((now - newMoon) % lunarMonth) / lunarMonth,
  };
}

/** Climbs along one side of the picture, crosses over the house and descends along the other. */
function pointOnPath(progress: number): Pick<SkyState, "x" | "y" | "visibility"> {
  const { left, right, horizon, top, climb } = path;
  const crossed = clamp((progress - climb) / (1 - 2 * climb), 0, 1);
  const climbed = clamp(Math.min(progress, 1 - progress) / climb, 0, 1);
  const height = Math.sin((Math.PI / 2) * climbed);

  return {
    x: left + (right - left) * crossed,
    y: horizon + (top - horizon) * height,
    visibility: clamp(height * 5, 0, 1),
  };
}

/** How far `now` is, from 0 to 1, along a path known by its middle and its end. */
function pathProgress(now: number, nextMiddle: number, end: number): number {
  // After the middle has passed, Home Assistant gives the one of the following day.
  const middle = nextMiddle - now > 12 * hour ? nextMiddle - day : nextMiddle;
  return clamp(0.5 + (now - middle) / (2 * (end - middle)), 0, 1);
}
