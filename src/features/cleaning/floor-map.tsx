import { CheckIcon } from "@phosphor-icons/react";
import { Toggle } from "@ui-sdk/react/toggle";
import { tapHaptic } from "@/lib/haptics";
import { useEntity, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings, type Floor } from "./cleaning-settings";
import { drawPath, type FloorPlan, planFromCamera, planFromMap, readPose } from "./floor-plan";
import { useMapData, useMapUrl } from "./map-data";
import { PlanFrame, placeAt, placeOverRoom, PlanLines } from "./plan-frame";
import { hasJob, isAtStation, robotId } from "./robot";
import { RobotMarker } from "./robot-marker";
import {
  type Room,
  roomLabel,
  useChosenRooms,
  useRobotFloor,
  useRoomProgress,
  useRooms,
} from "./rooms";

/**
 * The plan of a floor, where a tap chooses the rooms to clean. While the robot works on it, the
 * rooms fill in one after the other. Give it the floor as its key: the maps it holds are of one.
 */
export function FloorMap({ floor }: { floor: Floor }) {
  const plan = useFloorPlan(floor);
  const rooms = useRooms(floor.id);
  const here = useRobotFloor() === floor.id;
  const cleaning = useHassValue(({ states }) => here && hasJob(states[robotId]));

  return (
    <PlanFrame plan={plan} className="-mx-3 md:mx-0">
      {plan &&
        (cleaning ? (
          <RoomsUnderWay plan={plan} rooms={rooms} />
        ) : (
          <>
            <RoomChoice plan={plan} rooms={rooms} floorId={floor.id} />
            <PlanLines plan={plan} />
            <RoomNames plan={plan} rooms={rooms} />
          </>
        ))}
      {plan && here && <Robot plan={plan} cleaning={cleaning} />}
    </PlanFrame>
  );
}

/** The map of the floor once its answer is in, or what the websocket tells when there is none. */
function useFloorPlan({ map }: Floor): FloorPlan | undefined {
  const { url, version } = useMapUrl(map);
  const answer = useMapData(url, version);
  const camera = useEntity(map);

  return answer === undefined
    ? undefined
    : ((answer && planFromMap(answer)) ?? planFromCamera(camera));
}

interface RoomsProps {
  plan: FloorPlan;
  rooms: Room[];
}

function RoomChoice({ plan, rooms, floorId }: RoomsProps & { floorId: string }) {
  const { chosen, choose } = useChosenRooms(floorId);

  return (
    <div role="group" aria-label={t({ en: "Rooms to clean", it: "Stanze da pulire" })}>
      {plan.rooms.map((planRoom) => {
        const { id } = planRoom;
        const name = rooms.find((room) => room.id === id)?.name;
        // Hidden in the robot's own app, so it never goes there.
        return name === undefined ? null : (
          <Toggle
            key={id}
            aria-label={roomLabel(name)}
            pressed={chosen.includes(id)}
            onPressedChange={(pressed) => {
              tapHaptic();
              choose(id, pressed);
            }}
            className="absolute h-auto min-h-0 min-w-0 rounded-none border-0 bg-raised p-0 -outline-offset-8 transition-[background-color] duration-200 hover:bg-elevated active:scale-none data-pressed:bg-room-chosen data-pressed:hover:bg-accent"
            style={placeOverRoom(plan, planRoom)}
          />
        );
      })}
    </div>
  );
}

function RoomNames({ plan, rooms }: RoomsProps) {
  return (
    <div aria-hidden="true">
      {plan.rooms.map(({ id, center }) => {
        const name = rooms.find((room) => room.id === id)?.name;
        return (
          name !== undefined && (
            <span
              key={id}
              className="pointer-events-none absolute -translate-1/2 text-label whitespace-nowrap text-ink md:text-detail"
              style={placeAt(plan, center)}
            >
              {roomLabel(name)}
            </span>
          )
        );
      })}
    </div>
  );
}

const roomTones = {
  /** Not part of this cleaning. */
  excluded: "bg-canvas",
  pending: "bg-raised",
  now: "bg-room-now",
  done: "bg-room-done",
};

/** Follows the cleaning from room to room. */
function RoomsUnderWay({ plan, rooms }: RoomsProps) {
  const { done, pending } = useRoomProgress();
  const path = useCleaningPath();
  const current = useHassValue(({ states }) =>
    isAtStation(states) ? undefined : states[robotId]?.attributes.current_segment,
  );

  const stateOf = (id: number): keyof typeof roomTones => {
    if (done.includes(id)) {
      return "done";
    }
    if (id === current) {
      return "now";
    }
    return pending.includes(id) ? "pending" : "excluded";
  };
  const spoken = {
    excluded: undefined,
    pending: t({ en: "to do", it: "da fare" }),
    now: t({ en: "now", it: "adesso" }),
    done: t({ en: "cleaned", it: "pulita" }),
  };

  return (
    <>
      {plan.rooms.map((room) => (
        <div
          key={room.id}
          className={`absolute transition-[background-color] duration-700 ${roomTones[stateOf(room.id)]}`}
          style={placeOverRoom(plan, room)}
        />
      ))}
      <PlanLines plan={plan} path={path} />
      <ul aria-label={t({ en: "Rooms", it: "Stanze" })}>
        {plan.rooms.map(({ id, center }) => {
          const name = rooms.find((room) => room.id === id)?.name;
          const state = stateOf(id);
          return (
            name !== undefined && (
              <li
                key={id}
                className={`absolute flex -translate-1/2 flex-col items-center gap-0.5 text-label whitespace-nowrap text-shadow-md md:text-detail ${state === "excluded" ? "text-ink-muted" : "text-ink"}`}
                style={placeAt(plan, center)}
              >
                {roomLabel(name)}
                {state === "done" && <CheckIcon weight="bold" className="size-4" aria-hidden />}
                {spoken[state] && <span className="sr-only">{spoken[state]}</span>}
              </li>
            )
          );
        })}
      </ul>
    </>
  );
}

/** The map changes every 3 seconds during a cleaning, and weighs up to 20 kB on the network. */
const pathSeconds = 5;

/** Where the robot went since the cleaning began, when Home Assistant lets quadro read it. */
function useCleaningPath(): string | undefined {
  const { url, version } = useMapUrl(cleaningSettings.map);
  const moment = version === undefined ? undefined : Math.floor(Number(version) / pathSeconds);
  // Each address is asked for once, so there is nothing to keep.
  const strokes = useMapData(url, moment?.toString(), "no-store")?.path;
  return strokes ? drawPath(strokes) : undefined;
}

function Robot({ plan, cleaning }: { plan: FloorPlan; cleaning: boolean }) {
  const position = useHassValue(
    ({ states }) => states[cleaningSettings.map]?.attributes.vacuum_position as unknown,
  );
  const away = useHassValue(({ states }) => !isAtStation(states));
  const pose = readPose(position);

  return pose && <RobotMarker plan={plan} pose={pose} working={cleaning && away} />;
}
