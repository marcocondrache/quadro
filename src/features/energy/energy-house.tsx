import layout from "@/assets/energy-house.json";
import dayHouse from "@/assets/energy-house-day.webp";
import nightHouse from "@/assets/energy-house-night.webp";
import { HouseScene, type Frames } from "@/features/house/house-scene";
import { useEntity } from "@/lib/hass/hooks";
import { usePower } from "@/lib/hass/power";
import { BatteryLights } from "./battery-lights";
import { EnergyCable } from "./energy-cable";
import { EnergyCallout } from "./energy-callout";
import { useEnergyEntities, type EnergyNode } from "./energy-entities";
import { energyFlows } from "./energy-flows";

const frames: Frames = {
  phone: { left: 430, top: 95, width: 1428, height: 1370 },
  wide: { left: 0, top: 20, width: 2000, height: 1480 },
};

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
  // Not a number while the sensor is missing or unavailable.
  const charge = Number.parseFloat(level ?? "");

  return (
    <HouseScene
      dayImage={dayHouse.src}
      nightImage={nightHouse.src}
      artwork={layout}
      frames={frames}
      lines={
        <>
          {!Number.isNaN(charge) && <BatteryLights level={charge} flow={flows.battery} />}
          {nodes.map((node) => (
            <EnergyCable key={node} node={node} flow={flows[node]} />
          ))}
        </>
      }
    >
      <EnergyCallout node="solar" watts={power.solar} />
      <EnergyCallout node="home" watts={power.home} />
      <EnergyCallout node="battery" watts={power.battery} level={level} />
      <EnergyCallout node="grid" watts={power.grid} />
    </HouseScene>
  );
}
