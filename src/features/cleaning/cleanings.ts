import { formatMinutes, formatRecentDay, joinDetails } from "@/lib/format";
import { useEntity } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { formatArea } from "./robot";

export interface Cleaning {
  /** When it began, in seconds. The robot knows it by this. */
  id: number;
  area: number;
  minutes: number;
  completed: boolean;
}

/** The last cleanings, the latest first. */
export function useCleanings(): Cleaning[] {
  return (
    Object.values(useEntity(cleaningSettings.history)?.attributes ?? {})
      .flatMap(readCleaning)
      // Stopped before they began.
      .filter(({ area }) => area > 0)
      .toSorted((a, b) => b.id - a.id)
  );
}

/** For example "Yesterday · 54 m²". */
export function cleaningDetail({ id, area }: Cleaning): string {
  return joinDetails(formatRecentDay(id * 1000), formatArea(area));
}

/** For example "54 m² · 1 h 3 min". */
export function cleaningResult({ area, minutes, completed }: Cleaning): string {
  return joinDetails(
    formatArea(area),
    formatMinutes(minutes),
    completed ? undefined : t({ en: "Interrupted", it: "Interrotta" }),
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
      id: Number(timestamp),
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
