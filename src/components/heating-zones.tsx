import { heatingSettings } from "@/lib/hass/heating-settings";
import { useEntity, useHassActions } from "@/lib/hass/hooks";
import { formatDegrees } from "./format";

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
  const { openMoreInfo } = useHassActions();
  const { current_temperature: current, temperature: target } =
    useEntity(entityId)?.attributes ?? {};

  return (
    <button
      type="button"
      onClick={() => openMoreInfo(entityId)}
      className="-mx-3 flex w-[calc(100%+1.5rem)] items-center justify-between gap-4 rounded-xl px-3 py-4 text-left outline-ink-muted hover:bg-raised/60 focus-visible:outline-2"
    >
      <span>
        <span className="block text-row">{label}</span>
        {typeof target === "number" && (
          <span className="block text-detail text-ink/60">Impostata a {formatDegrees(target)}</span>
        )}
      </span>
      <span className="text-title tabular-nums">
        {typeof current === "number" ? formatDegrees(current) : "–"}
      </span>
    </button>
  );
}
