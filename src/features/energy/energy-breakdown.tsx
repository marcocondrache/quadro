import { formatDecimal } from "@/lib/format";
import { formatShare } from "./energy-format";
import { energyNodes } from "./energy-nodes";
import type { EnergyPaths } from "./energy-paths";
import { shareOf, type EnergySide } from "./energy-subjects";

interface EnergyBreakdownProps {
  side: EnergySide;
  paths: EnergyPaths | undefined;
  unit: string;
}

/** Where the energy of a side came from, or where it went. Also the legend of the chart. */
export function EnergyBreakdown({ side, paths, unit }: EnergyBreakdownProps) {
  const share = side.share && paths && shareOf(side, paths, side.share.paths);

  return (
    <section className="flex-1">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-detail text-ink-muted">{side.partsLabel}</h3>
        {side.share && share !== undefined && (
          <p className="text-detail text-ink-muted">
            {side.share.label} <span className="text-ink tabular-nums">{formatShare(share)}</span>
          </p>
        )}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5">
        {side.parts.map(({ node, path }) => {
          const { label, color, icon: NodeIcon } = energyNodes[node];
          const value = paths?.[path];
          const partShare = paths && shareOf(side, paths, [path]);
          return (
            <li key={path} className="flex items-start gap-3">
              <NodeIcon
                weight="fill"
                className="size-6 shrink-0"
                color={color}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block whitespace-nowrap tabular-nums">
                  <span className="text-subtitle">
                    {value === undefined ? "–" : `${formatDecimal(value)} ${unit}`}
                  </span>
                  {partShare !== undefined && (
                    <span className="ml-2 text-detail text-ink-muted">
                      {formatShare(partShare)}
                    </span>
                  )}
                </span>
                <span className="block text-detail text-ink-muted">{label}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
