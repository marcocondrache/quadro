import { useId } from "react";
import type { ChartScale } from "./chart-scale";
import type { EnergySlot } from "./energy-history";
import { energyNodes } from "./energy-nodes";
import type { EnergyPaths } from "./energy-paths";
import { sidesOf, type EnergyPart, type EnergySubject } from "./energy-subjects";

/** Below this the sensors are noise. In kW. */
const idlePower = 0.05;

interface PowerAreasProps {
  slots: EnergySlot[];
  subject: EnergySubject;
  scale: ChartScale;
}

/**
 * The power of a day as areas piled on each other. Each one reaches down to zero
 * behind the ones under it, so where two outlines meet only the front one shows.
 */
export function PowerAreas({ slots, subject, scale }: PowerAreasProps) {
  return (
    <svg
      viewBox={`0 ${-scale.top} ${slots.length} ${scale.top - scale.bottom}`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
      aria-hidden="true"
    >
      {sidesOf(subject).map((side) => {
        const below = side === subject.below;
        const pile = side.parts.map((part, index) => ({
          part,
          outline: outline(slots, part, side.parts.slice(0, index + 1), below ? 1 : -1),
        }));
        return pile
          .reverse()
          .map(({ part, outline }) => (
            <Area
              key={part.path}
              outline={outline}
              color={energyNodes[part.node].color}
              peak={below ? -scale.bottom : -scale.top}
            />
          ));
      })}
    </svg>
  );
}

interface AreaProps {
  outline: string;
  color: string;
  /** Where the fill is strongest. It fades towards zero. */
  peak: number;
}

function Area({ outline, color, peak }: AreaProps) {
  const fillId = useId();

  return (
    <>
      <linearGradient id={fillId} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={peak} y2="0">
        <stop stopColor={`color-mix(in srgb, ${color} 45%, var(--color-canvas))`} />
        <stop offset="1" stopColor={`color-mix(in srgb, ${color} 10%, var(--color-canvas))`} />
      </linearGradient>
      <path
        d={outline}
        fill={`url(#${fillId})`}
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
}

/** Follows the total of a pile, only while its last part has power. Slots are 1 wide. */
function outline(
  slots: EnergySlot[],
  part: EnergyPart,
  pile: EnergyPart[],
  direction: 1 | -1,
): string {
  const hasPower = (paths?: EnergyPaths) => paths !== undefined && paths[part.path] >= idlePower;

  return slots
    .map(({ paths }, index) => {
      if (!paths || !hasPower(paths)) {
        return "";
      }
      const total = pile.reduce((sum, { path }) => sum + paths[path], 0);
      const start = hasPower(slots[index - 1]?.paths) ? "" : `M${index} 0`;
      const end = hasPower(slots[index + 1]?.paths) ? "" : `L${index + 1} 0`;
      return `${start}L${index + 0.5} ${direction * total}${end}`;
    })
    .join("");
}
