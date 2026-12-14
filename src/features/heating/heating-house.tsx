import { useId } from "react";
import layout from "@/assets/heating-house.json";
import dayHouse from "@/assets/heating-house-day.webp";
import nightHouse from "@/assets/heating-house-night.webp";
import { Callout } from "@/features/house/callout";
import { FlowLine } from "@/features/house/flow-line";
import { HouseScene } from "@/features/house/house-scene";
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
import { indoorLabels, outdoorLabel } from "./heating-labels";
import { heatingSettings } from "./heating-settings";

const { entities } = heatingSettings;
const powerEntities = [entities.power];

/** The live heating of the house, drawn over the artwork where `heating-house.json` says. */
export function HeatingHouse() {
  const activity = useHeatPumpActivity();

  return (
    <HouseScene
      dayImage={dayHouse.src}
      nightImage={nightHouse.src}
      width={layout.width}
      height={layout.height}
      lines={
        <>
          {activity && <HeatFlows activity={activity} />}
          <HeatPumpFan running={activity !== undefined && isCompressorRunning(activity)} />
        </>
      }
    >
      <FloorCallout />
      {activity && (
        <>
          <Callout
            point={layout.devices.tower}
            artwork={layout}
            placement="above-right"
            value={indoorLabels[activity]}
            label={t({ en: "Indoor unit", it: "Unità interna" })}
          />
          <OutdoorUnitCallout activity={activity} />
        </>
      )}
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
        label={t({ en: "Floor water", it: "Acqua pavimento" })}
        detail={t({ en: "From the heating curve", it: "Da curva climatica" })}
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
        label={t({ en: "Outdoor unit", it: "Unità esterna" })}
        detail={outdoorLabel(activity)}
      />
    )
  );
}
