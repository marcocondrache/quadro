import { Section } from "@/components/section";
import { SwitchRow } from "@/components/switch-row";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useObservable } from "@/lib/observable";
import { cleaningSettings } from "./cleaning-settings";
import { robotId, supportsRoomCleaning } from "./robot";
import { roomSelection } from "./room-selection";

const { rooms } = cleaningSettings;

/** Chooses what "Start cleaning" cleans. */
export function RoomSwitches() {
  const supported = useHassValue(({ states }) => supportsRoomCleaning(states[robotId]));
  const chosen = useObservable(roomSelection);

  if (!supported || rooms.length === 0) {
    return null;
  }

  return (
    <Section
      title={t({ en: "Rooms", it: "Stanze" })}
      detail={t({
        en: "With no rooms chosen, the robot cleans everything",
        it: "Senza stanze scelte, il robot pulisce tutto",
      })}
      className="mt-8"
    >
      <ul className="mt-1">
        {rooms.map(({ label, areaId }) => (
          <li key={areaId}>
            <SwitchRow
              title={label}
              checked={chosen.includes(areaId)}
              onCheckedChange={(next) => roomSelection.choose(areaId, next)}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
