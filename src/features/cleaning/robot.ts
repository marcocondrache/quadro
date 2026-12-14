import { formatNumber } from "@ui-sdk/core/number";
import { callService, type HassEntities, type HassEntity } from "home-assistant-js-websocket";
import { controlsSettings } from "@/features/controls/controls-settings";
import { formatWhole, joinDetails } from "@/lib/format";
import { useConnection, useHassValue } from "@/lib/hass/hooks";
import { formatLocale } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { stateLabels } from "./robot-labels";

export const robotId = controlsSettings.robot;

/** `VacuumEntityFeature.CLEAN_AREA` of Home Assistant. */
const cleanAreaFeature = 16384;

export function supportsRoomCleaning(robot: HassEntity | undefined): boolean {
  return ((robot?.attributes.supported_features ?? 0) & cleanAreaFeature) !== 0;
}

/** Calls a `vacuum` service on the robot. Resolves to false when it fails. */
export function useRobotService() {
  const connection = useConnection();

  return (service: string, data?: object): Promise<boolean> =>
    callService(connection, "vacuum", service, data, { entity_id: robotId }).then(
      () => true,
      () => false,
    );
}

/** For example "Docked · 100%" or "Cleaning · Living room". */
export function useRobotDetail(): string | undefined {
  return useHassValue(({ states }) => {
    const state = states[robotId]?.state ?? "";
    const label = stateLabels[state];
    if (label === undefined) {
      return undefined;
    }
    if (state === "cleaning") {
      return joinDetails(label, currentRoom(states));
    }
    const battery = batteryLevel(states);
    return joinDetails(label, battery === undefined ? undefined : formatPercent(battery));
  });
}

export function batteryLevel(states: HassEntities): number | undefined {
  const sensor = Number.parseFloat(states[cleaningSettings.battery]?.state ?? "");
  if (!Number.isNaN(sensor)) {
    return sensor;
  }
  const attribute = states[robotId]?.attributes.battery_level;
  return typeof attribute === "number" ? attribute : undefined;
}

export function formatPercent(percent: number): string {
  return `${formatWhole(percent)}%`;
}

/** Where the robot is and how far it got, for example "Living room · 12 m² · 18 min". */
export function cleaningMetrics(states: HassEntities): string {
  const { cleaned_area: area, cleaning_time: minutes } = states[robotId]?.attributes ?? {};

  return joinDetails(
    currentRoom(states),
    typeof area === "number" && area > 0 ? `${formatNumber(area, formatLocale)} m²` : undefined,
    typeof minutes === "number" && minutes > 0
      ? `${formatNumber(minutes, formatLocale)} min`
      : undefined,
  );
}

/** What stopped the robot, when the error sensor says. */
export function errorText(states: HassEntities): string | undefined {
  const sensor = states[cleaningSettings.error];
  const code = sensorText(sensor);
  if (code === undefined || code === "no_error") {
    return undefined;
  }
  const description = [sensor?.attributes.description]
    .flat()
    .filter((part) => typeof part === "string")
    .join(" ");
  return cleaningSettings.errorLabels[code] ?? (description || undefined);
}

function currentRoom(states: HassEntities): string | undefined {
  return sensorText(states[cleaningSettings.currentRoom]);
}

function sensorText(sensor: HassEntity | undefined): string | undefined {
  const state = sensor?.state;
  return state === "unavailable" || state === "unknown" || state === "" ? undefined : state;
}
