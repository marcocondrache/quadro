import { useHassValue } from "@/lib/hass/hooks";
import { Observable, useObservable } from "@/lib/observable";
import { controlsSettings } from "@/features/controls/controls-settings";
import { cleaningSettings, type Floor } from "./cleaning-settings";

/** A room as the robot's map divides the floor. */
export interface Room {
  id: number;
  name: string;
}

const noRooms: Room[] = [];
const noIds: number[] = [];

/** The floors the robot has a map of. */
export function useFloors(): Floor[] {
  const known = useHassValue(({ states }) =>
    Object.keys(states[controlsSettings.robot]?.attributes.rooms ?? {}).join("\n"),
  ).split("\n");
  return cleaningSettings.floors.filter(({ id }) => known.includes(id));
}

/** The floor the robot believes it is on. */
export function useRobotFloor(): string | undefined {
  return useHassValue(({ states }) => {
    const floor: unknown = states[controlsSettings.robot]?.attributes.selected_map;
    return typeof floor === "string" ? floor : undefined;
  });
}

/** The rooms the robot can clean on a floor. */
export function useRooms(floorId: string): Room[] {
  return useHassValue(({ states }) => {
    const rooms: unknown = states[controlsSettings.robot]?.attributes.rooms;
    const ofFloor = (rooms as Record<string, unknown> | undefined)?.[floorId];
    return Array.isArray(ofFloor) ? (ofFloor as Room[]) : noRooms;
  });
}

/** For example "Utility room 2", from the robot's "Utility Room 2". */
export function roomLabel(name: string): string {
  const [, base = name, number = ""] = /^(.+?)( \d+)?$/.exec(name) ?? [];
  const label = cleaningSettings.roomLabels[base];
  return label === undefined ? name : `${label}${number}`;
}

export interface RoomProgress {
  done: number[];
  pending: number[];
}

/** The rooms of the cleaning under way. The map keeps them also while the mops are washed. */
export function useRoomProgress(): RoomProgress {
  const done = useMapRoomIds("completed_segments");
  const pending = useMapRoomIds("pending_segments");
  return { done, pending };
}

function useMapRoomIds(attribute: string): number[] {
  // As text, because every update of the map brings the same ids in a new array.
  const ids = useHassValue(({ states }) => {
    const list: unknown = states[cleaningSettings.map]?.attributes[attribute];
    return Array.isArray(list) ? list.join(",") : "";
  });
  return ids === "" ? noIds : ids.split(",").map(Number);
}

interface Choice {
  /** The ids start again on every floor. */
  floorId: string;
  ids: readonly number[];
}

/** The rooms that "Start cleaning" cleans, none for the whole floor. */
class RoomSelection extends Observable<Choice> {
  constructor() {
    super({ floorId: "", ids: noIds });
  }

  choose(floorId: string, id: number, chosen: boolean) {
    const current = this.read();
    const others = current.floorId === floorId ? current.ids.filter((other) => other !== id) : [];
    this.publish({ floorId, ids: chosen ? [...others, id] : others });
  }

  clear() {
    this.publish({ floorId: "", ids: noIds });
  }
}

const selection = new RoomSelection();

export function useChosenRooms(floorId: string) {
  const choice = useObservable(selection);

  return {
    chosen: choice.floorId === floorId ? choice.ids : noIds,
    choose: (id: number, chosen: boolean) => selection.choose(floorId, id, chosen),
    clear: () => selection.clear(),
  };
}
