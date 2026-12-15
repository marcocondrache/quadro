import { Figure } from "@/components/figure";
import { ReadingRow } from "@/components/row";
import { Section } from "@/components/section";
import { formatMinutes, formatRecentDay, formatTime, formatWhole, joinDetails } from "@/lib/format";
import { useEntity, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { formatArea, readNumber } from "./robot";

const { history, totals } = cleaningSettings;

const shownCleanings = 5;

interface Cleaning {
  time: number;
  area: number;
  minutes: number;
  completed: boolean;
}

/** The last cleanings, after what the robot did since it came to the house. */
export function CleaningHistory() {
  const attributes = useEntity(history)?.attributes;
  const cleanings = Object.values(attributes ?? {})
    .flatMap(readCleaning)
    // Stopped before they began.
    .filter(({ area }) => area > 0)
    .toSorted((a, b) => b.time - a.time)
    .slice(0, shownCleanings);

  if (cleanings.length === 0) {
    return null;
  }

  return (
    <Section title={t({ en: "Last cleanings", it: "Ultime pulizie" })}>
      <Totals />
      <ul className="mt-3">
        {cleanings.map((cleaning) => (
          <li key={cleaning.time}>
            <CleaningRow {...cleaning} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function CleaningRow({ time, area, minutes, completed }: Cleaning) {
  return (
    <ReadingRow
      title={formatRecentDay(time)}
      detail={joinDetails(
        formatArea(area),
        formatMinutes(minutes),
        completed ? undefined : t({ en: "Interrupted", it: "Interrotta" }),
      )}
      value={formatTime(time)}
      className="py-2"
    />
  );
}

function Totals() {
  const cleanings = useHassValue(({ states }) => readNumber(states, totals.cleanings));
  const area = useHassValue(({ states }) => readNumber(states, totals.area));
  const minutes = useHassValue(({ states }) => readNumber(states, totals.minutes));

  return (
    <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-4 empty:hidden">
      {cleanings !== undefined && (
        <Figure
          compact
          label={t({ en: "Cleanings", it: "Pulizie" })}
          value={formatWhole(cleanings)}
        />
      )}
      {area !== undefined && (
        <Figure
          compact
          label={t({ en: "Cleaned", it: "Superficie" })}
          value={formatWhole(area)}
          unit="m²"
        />
      )}
      {minutes !== undefined && (
        <Figure
          compact
          label={t({ en: "At work", it: "Al lavoro" })}
          value={formatWhole(minutes / 60)}
          unit="h"
        />
      )}
    </dl>
  );
}

/** Beside the cleanings, the attributes hold the entity's own name and icon. */
function readCleaning(attribute: unknown): Cleaning[] {
  if (typeof attribute !== "object" || attribute === null || !("timestamp" in attribute)) {
    return [];
  }
  const { timestamp, cleaned_area, cleaning_time, completed } = attribute as Record<
    string,
    unknown
  >;
  return [
    {
      time: Number(timestamp) * 1000,
      area: leadingNumber(cleaned_area),
      minutes: leadingNumber(cleaning_time),
      completed: completed !== false,
    },
  ];
}

/** The integration writes the unit too, as in "54 m²". */
function leadingNumber(text: unknown): number {
  const value = Number.parseFloat(String(text));
  return Number.isNaN(value) ? 0 : value;
}
