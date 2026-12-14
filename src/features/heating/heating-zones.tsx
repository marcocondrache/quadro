import { formatDegrees } from "@/lib/format";
import { useEntity } from "@/lib/hass/hooks";
import { heatingSettings } from "./heating-settings";

export function HeatingZones() {
  return (
    <section className="mt-8 md:max-w-4xl">
      <h2 className="text-title">Zone</h2>
      <ul className="mt-3 divide-y divide-line">
        {heatingSettings.entities.zones.map((zone) => (
          <li key={zone.entityId}>
            <HeatingZone {...zone} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function HeatingZone({ label, entityId }: { label: string; entityId: string }) {
  const { current_temperature: current, temperature: target } =
    useEntity(entityId)?.attributes ?? {};

  return (
    <div className="flex items-center gap-4 py-4 text-row">
      <span className="min-w-0 flex-1">
        <span className="block">{label}</span>
        <span className="block min-h-[1lh] text-detail text-ink/60">
          {typeof target === "number" ? `Impostata a ${formatDegrees(target)}` : undefined}
        </span>
      </span>
      <span className="text-title tabular-nums">
        {typeof current === "number" ? formatDegrees(current) : "–"}
      </span>
    </div>
  );
}
