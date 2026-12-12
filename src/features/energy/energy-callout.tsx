import layout from "@/assets/energy-house.json";
import { Callout } from "@/features/house/callout";
import { formatKilowatts } from "@/lib/format";
import type { EnergyNode } from "./energy-entities";
import { flowDirection } from "./energy-flows";
import { energyNodes } from "./energy-nodes";

const placements = {
  solar: "above-right",
  home: "above-right",
  battery: "below-left",
  grid: "below-right",
} as const;

interface EnergyCalloutProps {
  node: EnergyNode;
  /** Opened on tap. */
  entityId: string;
  watts: number | undefined;
  /** How full the battery is, in percent. */
  level?: string;
}

export function EnergyCallout({ node, entityId, watts, level }: EnergyCalloutProps) {
  if (watts === undefined) {
    return null;
  }

  const hasLevel = level !== undefined && !Number.isNaN(Number(level));
  const power = formatKilowatts(Math.abs(watts));

  return (
    <Callout
      point={layout.devices[node]}
      artwork={layout}
      placement={placements[node]}
      value={hasLevel ? `${power} · ${level}%` : power}
      label={energyNodes[node].label}
      detail={flowDirection(node, watts)}
      entityId={entityId}
    />
  );
}
