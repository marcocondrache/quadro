import { formatNumber } from "@ui-sdk/core/number";
import type { HassEntities, HassEntity } from "home-assistant-js-websocket";
import { controlsSettings } from "@/features/controls/controls-settings";
import { formatMinutes, formatWhole, joinDetails } from "@/lib/format";
import { isAvailable, useHassValue } from "@/lib/hass/hooks";
import { formatLocale } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { activityLabels, phaseLabels } from "./robot-labels";
import { roomLabel } from "./rooms";

export const robotId = controlsSettings.robot;

const phases = ["docked", "idle", "cleaning", "returning", "paused", "error"] as const;

export type RobotPhase = (typeof phases)[number];

/**
 * Where the robot is in its job, or undefined when it doesn't answer. The state of the
 * vacuum alone misleads: halfway through a cleaning it is "returning" or "docked" when the
 * mops need a wash, and once done it is "cleaning" again for the last one.
 */
export function robotPhase(states: HassEntities): RobotPhase | undefined {
  const robot = states[robotId];
  if (!isAvailable(robot)) {
    return undefined;
  }
  if (robot.state === "error" || robot.state === "paused") {
    return robot.state;
  }
  if (hasJob(robot)) {
    return "cleaning";
  }
  if (robot.state === "cleaning" && robot.attributes.started === false) {
    return "docked";
  }
  return phases.find((phase) => phase === robot.state);
}

/** Whether a cleaning is under way, also while it waits at the station. */
export function hasJob(robot: HassEntity | undefined): boolean {
  return robot?.attributes.started === true;
}

const stationActivities = new Set([
  "washing",
  "clean_add_water",
  "washing_paused",
  "auto_emptying",
  "drying",
  "charging",
  "charging_completed",
  "intelligent_recharging",
  "smart_charging",
]);

export function robotActivity(states: HassEntities): string | undefined {
  return readText(states, cleaningSettings.activity);
}

export function isAtStation(states: HassEntities): boolean {
  return stationActivities.has(robotActivity(states) ?? "");
}

/** For example "Docked" or "Washing the mops". */
export function robotLabel(states: HassEntities): string | undefined {
  const phase = robotPhase(states);
  if (phase === undefined) {
    return undefined;
  }
  // These say more than what the robot was doing when it stopped.
  if (phase === "paused" || phase === "error") {
    return phaseLabels[phase];
  }
  return activityLabels[robotActivity(states) ?? ""] ?? phaseLabels[phase];
}

/** For example "Docked · 100%" or "Vacuuming · Living room". */
export function useRobotDetail(): string | undefined {
  return useHassValue(({ states }) => {
    const label = robotLabel(states);
    if (label === undefined) {
      return undefined;
    }
    if (robotPhase(states) === "cleaning" && !isAtStation(states)) {
      return joinDetails(label, currentRoom(states));
    }
    const battery = batteryLevel(states);
    return joinDetails(label, battery === undefined ? undefined : formatPercent(battery));
  });
}

export function batteryLevel(states: HassEntities): number | undefined {
  const attribute = states[robotId]?.attributes.battery_level;
  return (
    readNumber(states, cleaningSettings.battery) ??
    (typeof attribute === "number" ? attribute : undefined)
  );
}

export function formatPercent(percent: number): string {
  return `${formatWhole(percent)}%`;
}

export function formatArea(squareMeters: number): string {
  return `${formatNumber(squareMeters, formatLocale)} m²`;
}

/** How far the robot got, for example "12 m² · 18 min". */
export function cleaningMetrics(states: HassEntities): string {
  const { cleaned_area: area, cleaning_time: minutes } = states[robotId]?.attributes ?? {};

  return joinDetails(
    typeof area === "number" && area > 0 ? formatArea(area) : undefined,
    typeof minutes === "number" && minutes > 0 ? formatMinutes(minutes) : undefined,
  );
}

/** What needs a hand, one line each: what stopped the robot, then the parts of its station. */
export function robotProblems(states: HassEntities): string {
  return [errorText(states), stationProblems(states)].filter(Boolean).join("\n");
}

/** What the station is missing, one line each. */
export function stationProblems(states: HassEntities): string {
  const problems = cleaningSettings.stationParts
    .map((part) => part.problems[states[part.entityId]?.state ?? ""])
    .filter((problem) => problem !== undefined);
  // Two sensors can report the same tank.
  return [...new Set(problems)].join("\n");
}

function errorText(states: HassEntities): string | undefined {
  const code = readText(states, cleaningSettings.error);
  if (code === undefined || code === "no_error") {
    return undefined;
  }
  const description = [states[cleaningSettings.error]?.attributes.description]
    .flat()
    .filter((part) => typeof part === "string")
    .join(" ");
  return cleaningSettings.errorLabels[code] ?? (description || undefined);
}

export function currentRoom(states: HassEntities): string | undefined {
  const name = readText(states, cleaningSettings.currentRoom);
  return name === undefined ? undefined : roomLabel(name);
}

export function readNumber(states: HassEntities, entityId: string): number | undefined {
  const value = Number.parseFloat(states[entityId]?.state ?? "");
  return Number.isNaN(value) ? undefined : value;
}

function readText(states: HassEntities, entityId: string): string | undefined {
  const state = states[entityId]?.state;
  return state === "unavailable" || state === "unknown" || state === "" ? undefined : state;
}
