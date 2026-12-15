import layout from "@/assets/energy-house.json";
import { FlowLine } from "@/features/house/flow-line";
import type { EnergyNode } from "./energy-entities";
import type { EnergyFlow } from "./energy-flows";

interface EnergyCableProps {
  node: EnergyNode;
  flow: EnergyFlow;
}

/** The conduits of a cable, side by side. */
export function EnergyCable({ node, flow }: EnergyCableProps) {
  const conduits = layout.cables[node];

  return conduits.map((points, index) => (
    <FlowLine
      key={index}
      points={points}
      width={layout.cableWidth}
      color={flow.colors[index]}
      flowing={flow.flowing}
      reversed={flow.reversed}
      speed={flow.speed}
      phase={index / conduits.length}
      fadeStart={node === "grid"}
    />
  ));
}
