import { clamp } from "@ui-sdk/core/number";
import type { HassEntities } from "home-assistant-js-websocket";
import { useHassValue } from "@/lib/hass/hooks";
import { watts } from "@/lib/hass/power";
import { heatingSettings } from "./heating-settings";

const { entities, compressorWatts, tankHours, curve } = heatingSettings;

/**
 * What the heat pump does. It heats the floor or the tank with the compressor, and
 * with "circulation" the indoor unit moves the water of the floor without it.
 */
export type HeatPumpActivity = "floor" | "tank" | "circulation" | "idle";

export function isCompressorRunning(activity: HeatPumpActivity): boolean {
  return activity === "floor" || activity === "tank";
}

export function isFloorFlowing(activity: HeatPumpActivity): boolean {
  return activity === "floor" || activity === "circulation";
}

/** Undefined while the power of the heat pump is unavailable. */
export function useHeatPumpActivity(): HeatPumpActivity | undefined {
  return useHassValue(({ states }) => heatPumpActivity(states));
}

/**
 * The thermostats ask for heat long before and after the compressor works, so only
 * its power tells whether it runs. They tell whether the water moves in the floor.
 */
function heatPumpActivity(states: HassEntities): HeatPumpActivity | undefined {
  const power = watts(states, entities.power);
  if (Number.isNaN(power)) {
    return undefined;
  }
  const floorAsksForHeat = entities.thermostats.some(
    (entityId) => states[entityId]?.attributes.hvac_action === "heating",
  );
  if (power < compressorWatts) {
    return floorAsksForHeat ? "circulation" : "idle";
  }
  return floorAsksForHeat && !isTankTime(states[entities.power].last_updated) ? "floor" : "tank";
}

function isTankTime(timestamp: string): boolean {
  const time = new Date(timestamp).toTimeString().slice(0, 5);
  return time >= tankHours.from && time < tankHours.until;
}

export function useOutsideTemperature(): number | undefined {
  return useHassValue(({ states }) => {
    const temperature = Number.parseFloat(states[entities.outsideTemperature]?.state ?? "");
    return Number.isNaN(temperature) ? undefined : temperature;
  });
}

/** The temperature the weather curve asks for. No sensor measures the water. */
export function useFloorWaterTemperature(): number | undefined {
  const outside = useOutsideTemperature();
  return outside === undefined ? undefined : flowTemperature(outside);
}

function flowTemperature(outside: number): number {
  const wanted = curve.base + curve.slope * (curve.base - outside);
  return clamp(wanted, curve.base, curve.maximum);
}
