import { formatDegrees } from "@/lib/format";
import { isAvailable, useEntity } from "@/lib/hass/hooks";
import { numberAttribute } from "./climate";
import { useHeatPumpActivity } from "./heat-pump";
import { activityLabels, setpointLabel } from "./heating-labels";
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
  const current = isAvailable(zone)
    ? numberAttribute(zone.attributes.current_temperature)
    : undefined;

  return (
    <li className="flex items-center gap-4">
      <span className="min-w-0 flex-1">
        <span className="block text-detail">{label}</span>
        <span className="block min-h-[1lh] text-label text-ink-muted">{setpointLabel(zone)}</span>
      </span>
      <span className="text-title tabular-nums">
        {current === undefined ? "–" : formatDegrees(current)}
      </span>
    </li>
  );
}

function HeatPumpSummary() {
  const activity = useHeatPumpActivity();

  return (
    <p className="mt-3 min-h-[1lh] text-detail text-ink-muted">
      {activity && activityLabels[activity]}
    </p>
  );
}
