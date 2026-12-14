import { clamp } from "@ui-sdk/core/number";
import { heatingSettings } from "@/features/heating/heating-settings";

const { curve } = heatingSettings;

/**
 * The water temperature the heating curve asks for at an outside temperature, with
 * the formula of `heat-pump.ts`. Undefined when it is too warm to heat the floor.
 */
export function floorWaterAt(outside: number): number | undefined {
  if (outside >= curve.base) {
    return undefined;
  }
  const wanted = curve.base + curve.slope * (curve.base - outside);
  return clamp(wanted, curve.base, curve.maximum);
}
