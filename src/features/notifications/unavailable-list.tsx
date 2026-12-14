import { formatNumber } from "@ui-sdk/core/number";
import type { UsedEntity } from "@/features/account/used-entities";
import { useEntity } from "@/lib/hass/hooks";
import { minute } from "@/lib/clock";
import { formatLocale, t } from "@/lib/i18n";

interface UnavailableListProps {
  entities: UsedEntity[];
  now: number;
}

export function UnavailableList({ entities, now }: UnavailableListProps) {
  return (
    <section>
      <h2 className="text-title">{t({ en: "Unavailable", it: "Non disponibili" })}</h2>
      <ul className="mt-1">
        {entities.map((entity) => (
          <li key={entity.entityId}>
            <UnavailableRow {...entity} now={now} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function UnavailableRow({ entityId, label, now }: UsedEntity & { now: number }) {
  const entity = useEntity(entityId);
  const since = Date.parse(entity?.last_changed ?? "");

  return (
    <div className="py-3 wrap-anywhere">
      <p className="text-row">{label ?? entity?.attributes.friendly_name ?? entityId}</p>
      <p className="text-detail text-ink/60">
        {Number.isNaN(since)
          ? t({ en: "Not responding", it: "Non risponde" })
          : t({
              en: `Not responding for ${formatElapsed(now - since)}`,
              it: `Non risponde da ${formatElapsed(now - since)}`,
            })}
      </p>
    </div>
  );
}

/** For example "1 hour" or "3 days". */
function formatElapsed(milliseconds: number): string {
  const minutes = Math.floor(milliseconds / minute);
  if (minutes < 1) {
    return t({ en: "less than a minute", it: "meno di un minuto" });
  }
  const hours = Math.floor(minutes / 60);
  const [amount, unit] =
    hours < 1
      ? [minutes, "minute"]
      : hours < 24
        ? [hours, "hour"]
        : [Math.floor(hours / 24), "day"];

  return formatNumber(amount, formatLocale, { style: "unit", unit, unitDisplay: "long" });
}
