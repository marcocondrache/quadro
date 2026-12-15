import { CheckIcon } from "@phosphor-icons/react";
import { ReadingRow } from "@/components/row";
import { Section } from "@/components/section";
import { SwitchRow } from "@/components/switch-row";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { hasJob, isAtStation, robotId } from "./robot";
import { type Room, roomLabel, useChosenRooms, useRoomProgress, useRooms } from "./rooms";

/** Chooses what "Start cleaning" cleans, then follows the cleaning from room to room. */
export function RoomList() {
  const rooms = useRooms();
  const cleaning = useHassValue(({ states }) => hasJob(states[robotId]));

  if (rooms.length === 0) {
    return null;
  }
  return cleaning ? <RoomsUnderWay rooms={rooms} /> : <RoomSwitches rooms={rooms} />;
}

function RoomSwitches({ rooms }: { rooms: Room[] }) {
  const { chosen, choose } = useChosenRooms();

  return (
    <Section
      title={t({ en: "Rooms", it: "Stanze" })}
      detail={t({
        en: "Choose none to clean the whole floor",
        it: "Senza scelte, pulisce tutto il piano",
      })}
    >
      <ul className="mt-1">
        {rooms.map(({ id, name }) => (
          <li key={id}>
            <SwitchRow
              title={roomLabel(name)}
              checked={chosen.includes(id)}
              onCheckedChange={(next) => choose(id, next)}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function RoomsUnderWay({ rooms }: { rooms: Room[] }) {
  const { done, pending } = useRoomProgress();
  const here = useHassValue(({ states }) =>
    isAtStation(states) ? undefined : states[robotId]?.attributes.current_segment,
  );
  const included = rooms.filter(({ id }) => done.includes(id) || pending.includes(id));

  if (included.length === 0) {
    return null;
  }

  return (
    <Section title={t({ en: "Rooms", it: "Stanze" })}>
      <ul className="mt-1">
        {included.map(({ id, name }) => (
          <li key={id}>
            <ReadingRow
              title={roomLabel(name)}
              value={
                done.includes(id) ? (
                  <CheckIcon
                    weight="bold"
                    className="size-5"
                    aria-label={t({ en: "Cleaned", it: "Pulita" })}
                  />
                ) : (
                  <span className="text-detail text-ink-muted">
                    {id === here
                      ? t({ en: "Now", it: "Adesso" })
                      : t({ en: "To do", it: "Da fare" })}
                  </span>
                )
              }
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
