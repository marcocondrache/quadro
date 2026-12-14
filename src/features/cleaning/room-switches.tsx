import { ToggleSwitch } from "@/components/toggle-switch";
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
    <section className="mt-8">
      <h2 className="text-title">{t({ en: "Rooms", it: "Stanze" })}</h2>
      <p className="text-detail text-ink-muted">
        {t({
          en: "With no rooms chosen, the robot cleans everything",
          it: "Senza stanze scelte, il robot pulisce tutto",
        })}
      </p>
      <ul className="mt-1">
        {rooms.map(({ label, areaId }) => (
          <li key={areaId}>
            <label className="-mx-3 flex min-h-16 cursor-pointer items-center gap-4 rounded-md px-3 py-3 text-row hover:bg-raised/60">
              <span className="min-w-0 flex-1">{label}</span>
              <ToggleSwitch
                checked={chosen.includes(areaId)}
                onCheckedChange={(next) => roomSelection.choose(areaId, next)}
              />
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
