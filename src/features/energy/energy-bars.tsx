import { percentFromTop, type ChartScale } from "./chart-scale";
import type { EnergySlot } from "./energy-history";
import { energyNodes } from "./energy-nodes";
import type { EnergyPaths } from "./energy-paths";
import { sidesOf, sideTotal, type EnergySide, type EnergySubject } from "./energy-subjects";

/** Below this a part reads as 0.0 kWh and would leave only a sliver. */
const smallestPart = 0.05;

interface EnergyBarsProps {
  slots: EnergySlot[];
  subject: EnergySubject;
  scale: ChartScale;
  /** The others fade while one is selected. */
  selected: number | undefined;
}

/** The energy of each day as piled bars. */
export function EnergyBars({ slots, subject, scale, selected }: EnergyBarsProps) {
  return (
    <div className="absolute inset-0 flex" aria-hidden="true">
      {slots.map(({ start, paths }, index) => (
        <div
          key={start}
          data-faded={(selected !== undefined && selected !== index) || undefined}
          className="relative mx-px flex-1 transition-opacity data-faded:opacity-40"
        >
          {paths && !isEmpty(subject, paths) ? (
            sidesOf(subject).map((side) => (
              <Bar
                key={side.label}
                side={side}
                paths={paths}
                scale={scale}
                below={side === subject.below}
              />
            ))
          ) : (
            <div
              className="absolute inset-x-0 mx-auto h-0.5 w-1/2 max-w-6 -translate-y-full rounded-full bg-ink/10"
              style={{ top: `${percentFromTop(scale, 0)}%` }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function isEmpty(subject: EnergySubject, paths: EnergyPaths): boolean {
  return sidesOf(subject).every((side) => sideTotal(side, paths) < smallestPart);
}

interface BarProps {
  side: EnergySide;
  paths: EnergyPaths;
  scale: ChartScale;
  below: boolean;
}

function Bar({ side, paths, scale, below }: BarProps) {
  const total = sideTotal(side, paths);
  const zero = percentFromTop(scale, 0);
  const height = (total / (scale.top - scale.bottom)) * 100;

  return (
    <div
      className={`absolute inset-x-0 mx-auto flex w-1/2 max-w-6 gap-0.5 overflow-hidden ${below ? "flex-col rounded-b-sm" : "flex-col-reverse rounded-t-sm"}`}
      style={{ top: `${below ? zero : zero - height}%`, height: `${height}%` }}
    >
      {side.parts
        .filter(({ path }) => paths[path] >= smallestPart)
        .map(({ node, path }) => (
          <div
            key={path}
            style={{
              flex: `${(paths[path] / total) * 100} 0 0`,
              background: energyNodes[node].color,
            }}
          />
        ))}
    </div>
  );
}
