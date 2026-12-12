import layout from "@/assets/energy-house.json";
import type { EnergyNode } from "@/lib/hass/energy";
import { useHassActions } from "@/lib/hass/hooks";
import { flowDirection } from "./energy-flows";

const kilowatts = new Intl.NumberFormat("it-IT", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Above or below the house, and on which side of its line the text goes. */
const placements: Record<EnergyNode, string> = {
  solar: "top-[3%] bottom-(--device-bottom) items-start border-l pl-1.5",
  home: "top-[3%] bottom-(--device-bottom) items-start border-l pl-1.5",
  battery:
    "top-(--device-top) min-h-[calc(97%-var(--device-top))] -translate-x-full items-end border-r pr-1.5",
  grid: "top-(--device-top) min-h-[calc(97%-var(--device-top))] items-end border-l pl-1.5",
};

/** Keeps the text at its end of the line when the button is taller than the text. */
const alignments: Record<EnergyNode, string> = {
  solar: "justify-start text-left",
  home: "justify-start text-left",
  battery: "justify-end text-right",
  grid: "justify-end text-left",
};

interface EnergyCalloutProps {
  node: EnergyNode;
  label: string;
  /** Opened on tap. */
  entityId: string;
  watts: number | undefined;
  /** How full the battery is, in percent. */
  level?: string;
}

/** A live reading at the end of a thin line that points at its device in the artwork. */
export function EnergyCallout({ node, label, entityId, watts, level }: EnergyCalloutProps) {
  const { openMoreInfo } = useHassActions();

  if (watts === undefined) {
    return null;
  }

  const [x, y] = layout.devices[node];
  const position = {
    left: `${(x / layout.width) * 100}%`,
    "--device-top": `${(y / layout.height) * 100}%`,
    "--device-bottom": `${(1 - y / layout.height) * 100}%`,
  };
  const direction = flowDirection(node, watts);

  return (
    <li
      className={`absolute flex border-ink/35 whitespace-nowrap ${placements[node]}`}
      style={position}
    >
      <button
        type="button"
        onClick={() => openMoreInfo(entityId)}
        className={`flex min-h-11 min-w-11 flex-col rounded-md px-1.5 hover:bg-ink/10 focus-visible:outline-2 focus-visible:outline-ink ${alignments[node]}`}
      >
        <span className="block text-label text-ink/70 uppercase">{label}</span>
        <span className="order-first block text-detail tabular-nums md:text-row">
          {kilowatts.format(Math.abs(watts) / 1000)} kW
          {level !== undefined && !Number.isNaN(Number(level)) && ` · ${level}%`}
        </span>
        {direction && <span className="block text-label text-ink/70">{direction}</span>}
      </button>
    </li>
  );
}
