import layout from "@/assets/energy-house.json";
import dayHouse from "@/assets/energy-house-day.webp";
import nightHouse from "@/assets/energy-house-night.webp";
import { FlowLine } from "@/features/house/flow-line";
import { HouseScene } from "@/features/house/house-scene";
import { useEntity } from "@/lib/hass/hooks";
import { usePower } from "@/lib/hass/power";
import { EnergyCallout } from "./energy-callout";
import { useEnergyEntities, type EnergyNode } from "./energy-entities";
import { energyFlows } from "./energy-flows";

const nodes: EnergyNode[] = ["solar", "battery", "grid", "home"];

/** The live energy of the house, drawn over the artwork where `energy-house.json` says. */
export function EnergyHouse() {
  const { power: entities, batteryLevel } = useEnergyEntities();
  const level = useEntity(batteryLevel ?? "")?.state;
  const power = {
    solar: usePower(entities.solar),
    battery: usePower(entities.battery),
    grid: usePower(entities.grid),
    home: usePower(entities.home),
  };
  const flows = energyFlows(power);

  return (
    <HouseScene
      dayImage={dayHouse}
      nightImage={nightHouse}
      width={layout.width}
      height={layout.height}
      lines={nodes.map((node) => {
        const flow = flows[node];
        return (
          flow && (
            <FlowLine
              key={node}
              points={layout.cables[node]}
              width={layout.cableWidth}
              color={flow.color}
              reversed={flow.reversed}
              fadeStart={node === "grid"}
            />
          )
        );
      })}
    >
      <EnergyCallout node="solar" label="Solare" entityId={entities.solar[0]} watts={power.solar} />
      <EnergyCallout node="home" label="Casa" entityId={entities.home[0]} watts={power.home} />
      <EnergyCallout
        node="battery"
        label="Batterie"
        entityId={entities.battery[0]}
        watts={power.battery}
        level={level}
      />
      <EnergyCallout node="grid" label="Rete" entityId={entities.grid[0]} watts={power.grid} />
    </HouseScene>
  );
}
