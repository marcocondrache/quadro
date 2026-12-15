import { useId } from "react";
import layout from "@/assets/heating-house.json";
import dayHouse from "@/assets/heating-house-day.webp";
import nightHouse from "@/assets/heating-house-night.webp";
import { Callout } from "@/features/house/callout";
import { FlowLine } from "@/features/house/flow-line";
import { HouseScene, type Frames } from "@/features/house/house-scene";
import { formatKilowatts } from "@/lib/format";
import { usePower } from "@/lib/hass/power";
import { t } from "@/lib/i18n";
import { HeatPumpFan } from "./heat-pump-fan";
import {
  isCompressorRunning,
  isFloorFlowing,
  useFloorWaterTemperature,
  useHeatPumpActivity,
  type HeatPumpActivity,
} from "./heat-pump";
import { heatingSettings } from "./heating-settings";

const { entities } = heatingSettings;
const powerEntities = [entities.power];

const frames: Frames = {
  phone: { left: 307, top: 45, width: 1333, height: 1245 },
  wide: { left: 0, top: -50, width: 2000, height: 1330 },
};

/**
 * The live heating of the house, drawn over the artwork where `heating-house.json` says.
 * The line under the title says in words what the heat pump does.
 */
export function HeatingHouse() {
  const activity = useHeatPumpActivity();

  return (
    <HouseScene
      dayImage={dayHouse.src}
      nightImage={nightHouse.src}
      artwork={layout}
      frames={frames}
      lines={
        <>
          {activity && <HeatFlows activity={activity} />}
          <HeatPumpFan running={activity !== undefined && isCompressorRunning(activity)} />
        </>
      }
    >
      <FloorCallout />
      <OutdoorUnitCallout />
    </HouseScene>
  );
}

/** The water of the floor is slower than the refrigerant. */
const waterSpeed = 0.6;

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
            speed={waterSpeed}
          />
          <FlowLine
            points={pipes.return}
            width={pipeWidth}
            color="var(--color-heat-spent)"
            speed={waterSpeed}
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
        // Worked out from the weather curve, not measured.
        value={t({ en: `About ${Math.round(water)}°`, it: `Circa ${Math.round(water)}°` })}
        label={t({ en: "Floor water", it: "Acqua pavimento" })}
      />
    )
  );
}

/** On its own because the power changes every few seconds. */
function OutdoorUnitCallout() {
  const watts = usePower(powerEntities);

  return (
    watts !== undefined && (
      <Callout
        point={layout.devices.unit}
        artwork={layout}
        placement="below-left"
        value={formatKilowatts(watts)}
        label={t({ en: "Outdoor unit", it: "Unità esterna" })}
      />
    )
  );
}
