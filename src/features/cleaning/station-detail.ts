import { formatMinutes } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings, type Consumable } from "./cleaning-settings";
import { readNumber, robotActivity } from "./robot";

/** From here on a part wants attention. */
const lowPercent = 10;

export function isDue(percent: number): boolean {
  return percent <= lowPercent;
}

/** For example "Drying the mops, 2 h 34 min left". What wants attention goes first. */
export function useStationDetail(): string | undefined {
  return useHassValue(({ states }) => {
    const parts = cleaningSettings.consumables.flatMap((part) => {
      const left = readNumber(states, part.entityId);
      return left === undefined ? [] : [{ part, left }];
    });
    const due = parts.filter(({ left }) => isDue(left));
    if (due.length > 1) {
      return t({ en: `${due.length} parts to check`, it: `${due.length} parti da controllare` });
    }
    if (due.length === 1) {
      return dueLabel(due[0].part);
    }
    if (robotActivity(states) === "drying") {
      return dryingLabel(readNumber(states, cleaningSettings.dryingMinutesLeft));
    }
    return parts.length === 0 ? undefined : t({ en: "All in order", it: "Tutto in ordine" });
  });
}

function dueLabel({ label, washable }: Consumable): string {
  return washable
    ? t({ en: `${label}: time to clean`, it: `${label}: da pulire` })
    : t({ en: `${label}: time to replace`, it: `${label}: da sostituire` });
}

export function dryingLabel(minutesLeft: number | undefined): string {
  if (minutesLeft === undefined) {
    return t({ en: "Drying the mops", it: "Asciuga i panni" });
  }
  const left = formatMinutes(minutesLeft);
  return t({ en: `Drying the mops, ${left} left`, it: `Asciuga i panni, ancora ${left}` });
}
