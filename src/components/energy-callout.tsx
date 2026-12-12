import layout from "@/assets/energy-house.json";
import type { EnergyNode } from "@/lib/hass/energy";

const kilowatts = new Intl.NumberFormat("it-IT", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Above or below the house, and on which side of its line the text goes. */
const placements: Record<EnergyNode, string> = {
  solar: "top-[3%] bottom-(--device-bottom) items-start border-l pl-3",
  home: "top-[3%] bottom-(--device-bottom) items-start border-l pl-3",
  battery: "top-(--device-top) bottom-[3%] -translate-x-full items-end border-r pr-3 text-right",
  grid: "top-(--device-top) bottom-[3%] items-end border-l pl-3",
};

interface EnergyCalloutProps {
  node: EnergyNode;
  label: string;
  watts: number | undefined;
  /** How full the battery is, in percent. */
  level?: string;
}

/** A live reading at the end of a thin line that points at its device in the artwork. */
export function EnergyCallout({ node, label, watts, level }: EnergyCalloutProps) {
  if (watts === undefined) {
    return null;
  }

  const [x, y] = layout.devices[node];
  const position = {
    left: `${(x / layout.width) * 100}%`,
    "--device-top": `${(y / layout.height) * 100}%`,
    "--device-bottom": `${(1 - y / layout.height) * 100}%`,
  };

  return (
    <div
      className={`absolute flex border-ink/35 whitespace-nowrap ${placements[node]}`}
      style={position}
    >
      <div className="flex flex-col-reverse">
        <dt className="text-label text-ink/70 uppercase">{label}</dt>
        <dd className="text-detail tabular-nums md:text-row">
          {kilowatts.format(Math.abs(watts) / 1000)} kW
          {level !== undefined && !Number.isNaN(Number(level)) && ` · ${level}%`}
        </dd>
      </div>
    </div>
  );
}
