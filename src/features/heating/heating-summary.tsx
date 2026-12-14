import { formatDegrees, joinDetails } from "@/lib/format";
import { isAvailable, useEntity } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { numberAttribute } from "./climate";
import { useHeatPumpActivity } from "./heat-pump";
import { indoorLabels, statusLabels } from "./heating-labels";
import { heatingSettings } from "./heating-settings";

/** The zones and the heat pump, for a tile of the overview. */
export function HeatingSummary() {
  return (
    <div>
      <ul className="space-y-2">
        {heatingSettings.entities.zones.map((zone) => (
          <ZoneSummary key={zone.entityId} {...zone} />
        ))}
      </ul>
      <HeatPumpSummary />
    </div>
  );
}

function ZoneSummary({ label, entityId }: { label: string; entityId: string }) {
  const zone = useEntity(entityId);
  const attributes = isAvailable(zone) ? zone.attributes : {};
  const current = numberAttribute(attributes.current_temperature);
  const target = numberAttribute(attributes.temperature);
  const setpoint =
    zone?.state === "off"
      ? t({ en: "Off", it: "Spento" })
      : target === undefined
        ? undefined
        : t({ en: `Set to ${formatDegrees(target)}`, it: `Impostata a ${formatDegrees(target)}` });

  return (
    <li className="flex items-center gap-4">
      <span className="min-w-0 flex-1">
        <span className="block text-detail">{label}</span>
        <span className="block min-h-[1lh] text-label text-ink-muted">{setpoint}</span>
      </span>
      <span className="text-title tabular-nums">
        {current === undefined ? "–" : formatDegrees(current)}
      </span>
    </li>
  );
}

function HeatPumpSummary() {
  const activity = useHeatPumpActivity();
  // Where the heat goes adds something only while the compressor makes it.
  const destination =
    activity === "floor" || activity === "tank" ? indoorLabels[activity] : undefined;

  return (
    <p className="mt-3 min-h-[1lh] text-detail text-ink-muted">
      {joinDetails(activity && statusLabels[activity], destination)}
    </p>
  );
}
