import { useHassValue } from "@/lib/hass/hooks";
import { countSwitchedOn } from "./listed-automations";

/** For the menu row, like "3 attivi". Undefined while none is switched on. */
export function useSchedulesDetail(): string | undefined {
  const count = useHassValue((state) => countSwitchedOn(state.states));

  if (count === 0) {
    return undefined;
  }
  return count === 1 ? "1 attivo" : `${count} attivi`;
}
