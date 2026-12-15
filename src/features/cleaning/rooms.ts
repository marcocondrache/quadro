import type { HassEntities } from "home-assistant-js-websocket";
import { useHassValue } from "@/lib/hass/hooks";
import { Observable, useObservable } from "@/lib/observable";
import { controlsSettings } from "@/features/controls/controls-settings";
import { cleaningSettings } from "./cleaning-settings";

/** A room as the robot's map divides the floor. */
export interface Room {
  id: number;
  name: string;
}

const noRooms: Room[] = [];
const noIds: number[] = [];

function currentFloor(states: HassEntities): string {
  const floor: unknown = states[controlsSettings.robot]?.attributes.selected_map;
  return typeof floor === "string" ? floor : "";
}

/** The rooms of the floor the robot is on. */
export function useRooms(): Room[] {
  return useHassValue(({ states }) => {
    const rooms: unknown = states[controlsSettings.robot]?.attributes.rooms;
    const ofFloor = (rooms as Record<string, unknown> | undefined)?.[currentFloor(states)];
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
  return useHassValue(({ states }) => {
    const ids: unknown = states[cleaningSettings.map]?.attributes[attribute];
    return Array.isArray(ids) ? (ids as number[]) : noIds;
  });
}

interface Choice {
  /** The ids start again on every floor. */
  floor: string;
  ids: readonly number[];
}

/** The rooms that "Start cleaning" cleans, none for the whole floor. */
class RoomSelection extends Observable<Choice> {
  constructor() {
    super({ floor: "", ids: noIds });
  }

  choose(floor: string, id: number, chosen: boolean) {
    const current = this.read();
    const others = current.floor === floor ? current.ids.filter((other) => other !== id) : noIds;
    this.publish({ floor, ids: chosen ? [...others, id] : others });
  }

  clear() {
    this.publish({ floor: "", ids: noIds });
  }
}

const selection = new RoomSelection();

export function useChosenRooms() {
  const choice = useObservable(selection);
  const floor = useHassValue(({ states }) => currentFloor(states));

  return {
    chosen: choice.floor === floor ? choice.ids : noIds,
    choose: (id: number, chosen: boolean) => selection.choose(floor, id, chosen),
    clear: () => selection.clear(),
  };
}
