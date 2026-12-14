import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { countSwitchedOn } from "./listed-automations";

/** For the menu row, like "3 active". Undefined while none is switched on. */
export function useSchedulesDetail(): string | undefined {
  const count = useHassValue((state) => countSwitchedOn(state.states));

  if (count === 0) {
    return undefined;
  }
  return count === 1
    ? t({ en: "1 active", it: "1 attivo" })
    : t({ en: `${count} active`, it: `${count} attivi` });
}
