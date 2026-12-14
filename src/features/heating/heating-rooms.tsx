import { ReadingRow } from "@/components/row";
import { Section } from "@/components/section";
import { formatDegrees } from "@/lib/format";
import { isAvailable, useEntity } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { numberAttribute } from "./climate";
import { heatingSettings } from "./heating-settings";

const { entities, roomLabels } = heatingSettings;

export function HeatingRooms() {
  return (
    <Section title={t({ en: "Rooms", it: "Stanze" })} className="mt-8">
      <ul className="mt-2">
        {entities.thermostats.map((entityId) => (
          <HeatingRoom key={entityId} entityId={entityId} />
        ))}
      </ul>
    </Section>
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
    <li>
      <ReadingRow
        title={name}
        detail={
          !available
            ? t({ en: "Unavailable", it: "Non disponibile" })
            : asksForHeat
              ? t({ en: "Calling for heat", it: "Chiede calore" })
              : undefined
        }
        value={current === undefined ? "–" : formatDegrees(current)}
        className="py-2"
      />
    </li>
  );
}
