import { Row } from "@/components/row";
import { formatDegrees } from "@/lib/format";
import { useEntity, useHassActions } from "@/lib/hass/hooks";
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
  const { openMoreInfo } = useHassActions();
  const { current_temperature: current, temperature: target } =
    useEntity(entityId)?.attributes ?? {};

  return (
    <Row
      onClick={() => openMoreInfo(entityId)}
      className="-mx-3 w-[calc(100%+1.5rem)] px-3 py-4"
      title={label}
      detail={typeof target === "number" ? `Impostata a ${formatDegrees(target)}` : undefined}
      trailing={
        <span className="text-title tabular-nums">
          {typeof current === "number" ? formatDegrees(current) : "–"}
        </span>
      }
    />
  );
}
