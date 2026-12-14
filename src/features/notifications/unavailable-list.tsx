import { formatNumber } from "@ui-sdk/core/number";
import { ReadingRow } from "@/components/row";
import { Section } from "@/components/section";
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
    <Section title={t({ en: "Unavailable", it: "Non disponibili" })}>
      <ul className="mt-1">
        {entities.map((entity) => (
          <li key={entity.entityId}>
            <UnavailableRow {...entity} now={now} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function UnavailableRow({ entityId, label, now }: UsedEntity & { now: number }) {
  const entity = useEntity(entityId);
  const since = Date.parse(entity?.last_changed ?? "");

  return (
    <ReadingRow
      title={label ?? entity?.attributes.friendly_name ?? entityId}
      detail={
        Number.isNaN(since)
          ? t({ en: "Not responding", it: "Non risponde" })
          : t({
              en: `Not responding for ${formatElapsed(now - since)}`,
              it: `Non risponde da ${formatElapsed(now - since)}`,
            })
      }
      className="py-3 wrap-anywhere"
    />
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
