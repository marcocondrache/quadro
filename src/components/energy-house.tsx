import layout from "@/assets/energy-house.json";
import dayHouse from "@/assets/energy-house-day.webp";
import nightHouse from "@/assets/energy-house-night.webp";
import { useEnergyEntities, usePower, type EnergyNode } from "@/lib/hass/energy";
import { useEntity } from "@/lib/hass/hooks";
import { useWeatherEntity } from "@/lib/hass/weather";
import { EnergyCable } from "./energy-cable";
import { EnergyCallout } from "./energy-callout";
import { energyFlows } from "./energy-flows";
import { ForegroundWeather } from "./foreground-weather";
import { Sky } from "./sky";
import { skyAt } from "./sky-position";
import { clearWeather, weatherOf } from "./weather-conditions";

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
  const sun = useEntity("sun.sun");
  const sky = sun && skyAt(sun);
  const daylight = sky?.daylight ?? 0;
  const weatherEntity = useWeatherEntity();
  const weather = weatherEntity ? weatherOf(weatherEntity) : clearWeather;

  return (
    <div className="relative -mx-7 md:mx-0 md:max-w-4xl">
      {sky && <Sky sky={sky} weather={weather} />}
      <div className="relative" style={{ aspectRatio: layout.width / layout.height }}>
        {daylight < 1 && <img src={nightHouse} alt="" className="absolute inset-0 size-full" />}
        {daylight > 0 && (
          <img
            src={dayHouse}
            alt=""
            className="absolute inset-0 size-full"
            style={{ opacity: daylight }}
          />
        )}
      </div>
      <ForegroundWeather weather={weather} />
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="absolute inset-0 size-full"
        aria-hidden="true"
      >
        {nodes.map((node) => {
          const flow = flows[node];
          return (
            flow && (
              <EnergyCable
                key={node}
                points={layout.cables[node]}
                flow={flow}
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
    </div>
  );
}
