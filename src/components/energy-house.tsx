import layout from "@/assets/energy-house.json";
import dayHouse from "@/assets/energy-house-day.webp";
import nightHouse from "@/assets/energy-house-night.webp";
import { useEnergyEntities, usePower, type EnergyNode } from "@/lib/hass/energy";
import { useEntity } from "@/lib/hass/hooks";
import { EnergyCallout } from "./energy-callout";
import { energyFlows } from "./energy-flows";
import { FlowLine } from "./flow-line";
import { HouseScene } from "./house-scene";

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
    >
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="absolute inset-0 size-full"
        aria-hidden="true"
      >
        {nodes.map((node) => {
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
      </svg>
      <ul>
        <EnergyCallout
          node="solar"
          label="Solare"
          entityId={entities.solar[0]}
          watts={power.solar}
        />
        <EnergyCallout node="home" label="Casa" entityId={entities.home[0]} watts={power.home} />
        <EnergyCallout
          node="battery"
          label="Batterie"
          entityId={entities.battery[0]}
          watts={power.battery}
          level={level}
        />
        <EnergyCallout node="grid" label="Rete" entityId={entities.grid[0]} watts={power.grid} />
      </ul>
    </HouseScene>
  );
}
