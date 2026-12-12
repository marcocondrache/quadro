import { useId } from "react";
import layout from "@/assets/heating-house.json";
import dayHouse from "@/assets/heating-house-day.webp";
import nightHouse from "@/assets/heating-house-night.webp";
import { usePower } from "@/lib/hass/energy";
import {
  isCompressorRunning,
  isFloorFlowing,
  useFloorWaterTemperature,
  useHeatPumpActivity,
  type HeatPumpActivity,
} from "@/lib/hass/heating";
import { heatingSettings } from "@/lib/hass/heating-settings";
import { Callout } from "./callout";
import { FlowLine } from "./flow-line";
import { formatKilowatts } from "./format";
import { HeatPumpFan } from "./heat-pump-fan";
import { indoorLabels, outdoorLabel } from "./heating-labels";
import { HouseScene } from "./house-scene";

const { entities } = heatingSettings;
const powerEntities = [entities.power];

/** The live heating of the house, drawn over the artwork where `heating-house.json` says. */
export function HeatingHouse() {
  const activity = useHeatPumpActivity();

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
        {activity && <HeatFlows activity={activity} />}
        <HeatPumpFan running={activity !== undefined && isCompressorRunning(activity)} />
      </svg>
      <ul>
        <FloorCallout />
        {activity && (
          <>
            <Callout
              point={layout.devices.tower}
              artwork={layout}
              placement="above-right"
              value={indoorLabels[activity]}
              label="Unità interna"
              entityId={entities.energyToday}
            />
            <OutdoorUnitCallout activity={activity} />
          </>
        )}
      </ul>
    </HouseScene>
  );
}

function HeatFlows({ activity }: { activity: HeatPumpActivity }) {
  const { pipes, pipeWidth, tower, heatedFloor } = layout;

  return (
    <>
      {isCompressorRunning(activity) && (
        <FlowLine points={pipes.refrigerant} width={pipeWidth} color="var(--color-refrigerant)" />
      )}
      {activity === "tank" && <TankGlow outline={tower} />}
      {isFloorFlowing(activity) && (
        <>
          <polygon points={heatedFloor.join(" ")} className="fill-heat/10" />
          <FlowLine
            points={pipes.supply}
            width={pipeWidth}
            color="var(--color-heat)"
            seconds={12}
          />
          <FlowLine
            points={pipes.return}
            width={pipeWidth}
            color="var(--color-heat-spent)"
            seconds={4}
          />
        </>
      )}
    </>
  );
}

/** Warms up the lower part of the indoor unit, where the hot water tank is. */
function TankGlow({ outline }: { outline: number[][] }) {
  const gradientId = useId();

  return (
    <>
      <linearGradient id={gradientId} x1="0" y1="1" x2="0" y2="0.3">
        <stop stopColor="var(--color-heat)" stopOpacity={0.8} />
        <stop offset="1" stopColor="var(--color-heat)" stopOpacity={0} />
      </linearGradient>
      <polygon
        points={outline.join(" ")}
        fill={`url(#${gradientId})`}
        className="animate-pulse drop-shadow-[0_0_24px_var(--color-heat)] motion-reduce:animate-none"
      />
    </>
  );
}

function FloorCallout() {
  const water = useFloorWaterTemperature();

  return (
    water !== undefined && (
      <Callout
        point={layout.devices.floor}
        artwork={layout}
        placement="above-right"
        value={`${Math.round(water)}°`}
        label="Acqua pavimento"
        detail="Da curva climatica"
        entityId={entities.outsideTemperature}
      />
    )
  );
}

/** On its own because the power changes every few seconds. */
function OutdoorUnitCallout({ activity }: { activity: HeatPumpActivity }) {
  const watts = usePower(powerEntities);

  return (
    watts !== undefined && (
      <Callout
        point={layout.devices.unit}
        artwork={layout}
        placement="below-right"
        value={formatKilowatts(watts)}
        label="Unità esterna"
        detail={outdoorLabel(activity)}
        entityId={entities.power}
      />
    )
  );
}
