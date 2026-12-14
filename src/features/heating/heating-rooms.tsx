import { formatDegrees } from "@/lib/format";
import { isAvailable, useEntity } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { numberAttribute } from "./climate";
import { heatingSettings } from "./heating-settings";

const { entities, roomLabels } = heatingSettings;

export function HeatingRooms() {
  return (
    <section className="mt-8 md:max-w-4xl">
      <h2 className="text-title">{t({ en: "Rooms", it: "Stanze" })}</h2>
      <ul className="mt-3">
        {entities.thermostats.map((entityId) => (
          <HeatingRoom key={entityId} entityId={entityId} />
        ))}
      </ul>
    </section>
  );
}

function HeatingRoom({ entityId }: { entityId: string }) {
  const thermostat = useEntity(entityId);
  const name = roomLabels[entityId] ?? thermostat?.attributes.friendly_name;
  const available = isAvailable(thermostat);
  const current = available
    ? numberAttribute(thermostat.attributes.current_temperature)
    : undefined;
  const asksForHeat = available && thermostat.attributes.hvac_action === "heating";

  // Without a name the row would not say which room it is.
  if (name === undefined) {
    return null;
  }

  return (
    <li className="flex min-h-16 items-center gap-4 py-2 text-row">
      <span className="min-w-0 flex-1">
        <span className="block">{name}</span>
        {asksForHeat && (
          <span className="block text-detail text-ink/60">
            {t({ en: "Calling for heat", it: "Chiede calore" })}
          </span>
        )}
        {!available && (
          <span className="block text-detail text-ink/60">
            {t({ en: "Unavailable", it: "Non disponibile" })}
          </span>
        )}
      </span>
      <span className="tabular-nums">{current === undefined ? "–" : formatDegrees(current)}</span>
    </li>
  );
}
