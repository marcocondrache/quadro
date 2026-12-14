import type { HassEntities } from "home-assistant-js-websocket";
import { ReadingRow } from "@/components/row";
import { Section } from "@/components/section";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { formatPercent } from "./robot";

const { consumables } = cleaningSettings;

/** The life left of the parts that wear out. */
export function Maintenance() {
  const known = useHassValue(({ states }) =>
    consumables.some(({ entityId }) => lifeLeft(states, entityId) !== undefined),
  );

  if (!known) {
    return null;
  }

  return (
    <Section title={t({ en: "Maintenance", it: "Manutenzione" })} className="mt-8">
      <ul className="mt-1">
        {consumables.map((consumable) => (
          <ConsumableRow key={consumable.label} {...consumable} />
        ))}
      </ul>
    </Section>
  );
}

function ConsumableRow({ label, entityId }: { label: string; entityId: string }) {
  const left = useHassValue(({ states }) => lifeLeft(states, entityId));

  if (left === undefined) {
    return null;
  }

  return (
    <li>
      <ReadingRow title={label} value={formatPercent(left)} className="py-3" />
    </li>
  );
}

/** Undefined unless the sensor reports a percentage: some count the hours left instead. */
function lifeLeft(states: HassEntities, entityId: string): number | undefined {
  const sensor = states[entityId];
  if (sensor?.attributes.unit_of_measurement !== "%") {
    return undefined;
  }
  const left = Number.parseFloat(sensor.state);
  return Number.isNaN(left) ? undefined : left;
}
