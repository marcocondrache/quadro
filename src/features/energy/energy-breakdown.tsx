import { formatDecimal, joinDetails } from "@/lib/format";
import { energyNodes } from "./energy-nodes";
import type { EnergyPaths } from "./energy-paths";
import { sideTotal, type EnergySide } from "./energy-subjects";

interface EnergyBreakdownProps {
  side: EnergySide;
  paths: EnergyPaths | undefined;
  unit: string;
}

/** Where the energy of a side came from, or where it went. Also the legend of the chart. */
export function EnergyBreakdown({ side, paths, unit }: EnergyBreakdownProps) {
  const total = paths && sideTotal(side, paths);

  return (
    <section className="flex-1">
      <h3 className="text-detail text-ink-muted">{side.partsLabel}</h3>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5">
        {side.parts.map(({ node, path }) => {
          const { label, color, icon: NodeIcon } = energyNodes[node];
          const value = paths?.[path];
          return (
            <li key={path} className="flex items-start gap-3">
              <NodeIcon
                weight="fill"
                className="size-6 shrink-0"
                color={color}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-subtitle tabular-nums">
                  {value === undefined ? "–" : `${formatDecimal(value)} ${unit}`}
                </span>
                <span className="block text-detail text-ink-muted">
                  {joinDetails(
                    label,
                    value === undefined ? undefined : `${percentOf(value, total ?? 0)}%`,
                  )}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function percentOf(value: number, total: number): number {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}
