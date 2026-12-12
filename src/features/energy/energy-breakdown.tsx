import { formatDecimal } from "@/lib/format";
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
      <ul className="mt-3 divide-y-2 divide-line rounded-md border-2 border-line">
        {side.parts.map(({ node, path }) => {
          const { label, color, icon: NodeIcon } = energyNodes[node];
          const value = paths?.[path];
          return (
            <li key={path} className="flex min-h-12 items-center gap-2 px-4 text-detail">
              <NodeIcon weight="fill" className="mr-1 size-5" color={color} aria-hidden="true" />
              {value !== undefined && (
                <span className="tabular-nums">{percentOf(value, total ?? 0)}%</span>
              )}
              <span className="flex-1 text-ink-muted">{label}</span>
              <span className="text-ink-muted tabular-nums">
                {value === undefined ? "–" : `${formatDecimal(value)} ${unit}`}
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
