import type { HassEntities } from "home-assistant-js-websocket";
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
    <section className="mt-8">
      <h2 className="text-title">{t({ en: "Maintenance", it: "Manutenzione" })}</h2>
      <ul className="mt-1">
        {consumables.map((consumable) => (
          <ConsumableRow key={consumable.label} {...consumable} />
        ))}
      </ul>
    </section>
  );
}

function ConsumableRow({ label, entityId }: { label: string; entityId: string }) {
  const left = useHassValue(({ states }) => lifeLeft(states, entityId));

  if (left === undefined) {
    return null;
  }

  return (
    <li className="flex min-h-16 items-center gap-4 py-3 text-row">
      <span className="min-w-0 flex-1">{label}</span>
      <span className="tabular-nums">{formatPercent(left)}</span>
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
