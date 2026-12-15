import { clamp } from "@ui-sdk/core/number";
import layout from "@/assets/energy-house.json";
import { FlowLine } from "@/features/house/flow-line";
import type { EnergyFlow } from "./energy-flows";
import { energyNodes } from "./energy-nodes";

/** In the pixels of the artwork. */
const width = 8;

interface BatteryLightsProps {
  /** How full the batteries are, in percent. */
  level: number;
  flow: EnergyFlow;
}

/**
 * The artwork has the lights of the batteries lit to the top: this darkens them
 * above the charge, and runs a pulse up the rest while they charge and down while
 * they discharge.
 */
export function BatteryLights({ level, flow }: BatteryLightsProps) {
  const full = clamp(level / 100, 0, 1);

  return layout.batteryLights.map(([bottom, top]) => {
    const charge = [0, 1].map((axis) => bottom[axis] + full * (top[axis] - bottom[axis]));
    return (
      <g key={bottom[0]}>
        <path
          d={`M${charge.join(" ")}L${top.join(" ")}`}
          strokeWidth={width + 3}
          strokeLinecap="square"
          className="stroke-[#0c1714]"
        />
        <FlowLine
          points={[bottom, charge]}
          width={width}
          color={energyNodes.battery.color}
          flowing={flow.flowing}
          reversed={!flow.reversed}
          speed={flow.speed}
        />
      </g>
    );
  });
}
