import { clamp } from "@ui-sdk/core/number";
import type { HassEntity } from "home-assistant-js-websocket";

/** In millimeters on the robot's map, with the y axis pointing up. */
export interface Point {
  x: number;
  y: number;
}

/** Where something is and where it faces, in degrees counterclockwise from the x axis. */
export interface Pose extends Point {
  angle: number;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PlanRoom {
  id: number;
  /** Where its name goes, inside the room even when it bends around another. */
  center: Point;
  outline: Point[];
  floor: FloorMaterial;
}

/** Undefined for carpets and for what the robot can't tell. */
export type FloorMaterial = "boards-across" | "boards-along" | "tiles" | undefined;

export interface FloorPlan {
  rooms: PlanRoom[];
  doors: [Point, Point][];
  furniture: Box[];
  /** The station, with its back to a wall. */
  dock: Box | undefined;
  bounds: Box;
}

/** What quadro reads of the map that the integration serves as JSON. */
export interface MapData {
  segments?: unknown[][] | null;
  walls?: Record<string, number[][]> | null;
  doors?: number[][] | null;
  furnitures?: number[][] | null;
  charger_position?: number[] | null;
  path?: number[][] | null;
}

/** The plan with the true walls and doors, or undefined when the map has none yet. */
export function planFromMap(map: MapData): FloorPlan | undefined {
  const rooms = (map.segments ?? []).flatMap((segment): PlanRoom[] => {
    const id = Number(segment[0]);
    const outline = map.walls?.[id]?.map(([x, y]) => ({ x, y }));
    const [material, direction] = [segment[8], segment[9]];
    return outline
      ? [
          {
            id,
            // The map has a place for the name too, but often right on a wall.
            center: middleOfLargestPart(outline, (point) => isInside(outline, point)),
            outline,
            floor: floorMaterial({
              isWood: material === 1,
              isTile: material === 2,
              isAlong: direction === 90,
            }),
          },
        ]
      : [];
  });
  const [dockX, dockY, dockAngle] = map.charger_position ?? [];

  return finishPlan({
    rooms,
    doors: (map.doors ?? []).map(([x0, y0, x1, y1]) => [
      { x: x0, y: y0 },
      { x: x1, y: y1 },
    ]),
    furniture: (map.furnitures ?? []).map((item) => ({
      center: { x: item[0], y: item[1] },
      width: item[2],
      height: item[3],
      roomId: item[8],
    })),
    docked: dockX === undefined ? undefined : { x: dockX, y: dockY, angle: dockAngle },
  });
}

interface MaterialFacts {
  isWood: boolean;
  isTile: boolean;
  /** Whether the boards follow the y axis. */
  isAlong: boolean;
}

function floorMaterial({ isWood, isTile, isAlong }: MaterialFacts): FloorMaterial {
  if (isWood) {
    return isAlong ? "boards-along" : "boards-across";
  }
  return isTile ? "tiles" : undefined;
}

interface RoomAttributes {
  room_id: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  floor_material?: string;
  floor_material_direction?: string | null;
}

interface FurnitureAttributes extends Point {
  width: number;
  height: number;
  room_id: number;
}

/**
 * The plan as far as the camera of a floor tells it over the websocket: every room as the
 * rectangle around it. The largest come first, so the ones beside them cover what is not theirs.
 */
export function planFromCamera(camera: HassEntity | undefined): FloorPlan | undefined {
  const { rooms, furnitures, charger_position: dock } = camera?.attributes ?? {};
  const known = Object.values((rooms ?? {}) as Record<string, RoomAttributes>);
  const alignX = wallsThrough(known.flatMap(({ x0, x1 }) => [x0, x1]));
  const alignY = wallsThrough(known.flatMap(({ y0, y1 }) => [y0, y1]));
  const outlined = known
    .map((room) => ({
      room,
      outline: rectangle(alignX(room.x0), alignY(room.y0), alignX(room.x1), alignY(room.y1)),
    }))
    .toSorted((a, b) => areaOf(b.outline) - areaOf(a.outline));
  const corners = outlined.flatMap(({ outline }) => outline);

  return finishPlan({
    rooms: outlined.map(({ room, outline }, index) => {
      const smaller = outlined.slice(index + 1);
      return {
        id: room.room_id,
        center: middleOfLargestPart(
          corners,
          (point) =>
            isInside(outline, point) && !smaller.some((other) => isInside(other.outline, point)),
        ),
        outline,
        floor: floorMaterial({
          isWood: room.floor_material === "Wood",
          isTile: room.floor_material === "Tile",
          isAlong: room.floor_material_direction === "Vertical",
        }),
      };
    }),
    doors: [],
    furniture: ((furnitures ?? []) as FurnitureAttributes[]).map(
      ({ width, height, room_id: roomId, ...center }) => ({ center, width, height, roomId }),
    ),
    docked: readPose(dock),
  });
}

/** Closer than this, the edges of two rooms are the two sides of a wall, or where furniture hid it. */
const wallDistance = 600;

/** Puts the edges that belong to one wall on the same line. */
function wallsThrough(edges: number[]): (edge: number) => number {
  const walls: number[][] = [];
  for (const edge of sortedOnce(edges)) {
    const wall = walls.at(-1);
    if (wall && edge - wall[wall.length - 1] < wallDistance) {
      wall.push(edge);
    } else {
      walls.push([edge]);
    }
  }
  return (edge) => {
    const wall = walls.find((sides) => sides.includes(edge)) ?? [edge];
    return wall.reduce((sum, side) => sum + side, 0) / wall.length;
  };
}

function rectangle(x0: number, y0: number, x1: number, y1: number): Point[] {
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

function areaOf(outline: Point[]): number {
  const { width, height } = boundsOf(outline);
  return width * height;
}

/** Where the robot is, or where it stands when docked, as the cameras tell it. */
export function readPose(position: unknown): Pose | undefined {
  if (typeof position !== "object" || position === null) {
    return undefined;
  }
  const { x, y, a } = position as Record<string, unknown>;
  return typeof x === "number" && typeof y === "number"
    ? { x, y, angle: typeof a === "number" ? a : 0 }
    : undefined;
}

interface Furniture {
  center: Point;
  width: number;
  height: number;
  roomId: number;
}

interface UnfinishedPlan extends Pick<FloorPlan, "rooms" | "doors"> {
  furniture: Furniture[];
  /** Where the robot stands at the station, facing away from it. */
  docked: Pose | undefined;
}

function finishPlan({ rooms, doors, furniture, docked }: UnfinishedPlan): FloorPlan | undefined {
  return rooms.length === 0
    ? undefined
    : {
        rooms,
        doors,
        furniture: furniture.map((item) => placeInRoom(item, rooms)),
        dock: docked && placeDock(docked, rooms),
        bounds: boundsOf(rooms.flatMap(({ outline }) => outline)),
      };
}

const dockSize = { width: 460, depth: 400 };

/** From the middle of the docked robot to the wall behind the station, when the plan has none near. */
const usualWallDistance = 540;

/**
 * Puts the station square against the wall behind the docked robot. The heading of the robot is a
 * few degrees off, and a wall of the plan is not exactly where the robot measured it.
 */
function placeDock(docked: Pose, rooms: PlanRoom[]): Box {
  const back = ((Math.round(docked.angle / 90) + 2) * Math.PI) / 2;
  const [backX, backY] = [Math.round(Math.cos(back)), Math.round(Math.sin(back))];
  const behind = ({ x, y }: Point) => (x - docked.x) * backX + (y - docked.y) * backY;
  const aside = ({ x, y }: Point) => (y - docked.y) * backX - (x - docked.x) * backY;

  const walls = rooms.flatMap(({ outline }) =>
    outline
      .map((from, index) => [from, outline[(index + 1) % outline.length]])
      .filter(([from, to]) => aside(from) * aside(to) < 0)
      .map(([from]) => behind(from))
      .filter((distance) => distance > 0),
  );
  const nearest = Math.min(...walls);
  const wall = nearest < 2 * usualWallDistance ? nearest : usualWallDistance;

  const corner = (distance: number, side: number): Point => ({
    x: docked.x + backX * distance - backY * side,
    y: docked.y + backY * distance + backX * side,
  });
  return boundsOf([
    corner(wall, -dockSize.width / 2),
    corner(wall - dockSize.depth, dockSize.width / 2),
  ]);
}

/** The robot guesses where furniture stands, at times halfway through a wall. */
function placeInRoom({ center, width, height, roomId }: Furniture, rooms: PlanRoom[]): Box {
  const box = { left: center.x - width / 2, top: center.y + height / 2, width, height };
  const room = rooms.find(({ id }) => id === roomId);
  if (room === undefined) {
    return box;
  }
  const around = boundsOf(room.outline);
  return {
    ...box,
    left: clamp(box.left, around.left, around.left + around.width - width),
    top: clamp(box.top, around.top - around.height + height, around.top),
  };
}

export function boundsOf(points: Point[]): Box {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const left = Math.min(...xs);
  const top = Math.max(...ys);
  return { left, top, width: Math.max(...xs) - left, height: top - Math.min(...ys) };
}

/**
 * The middle of the largest rectangle that `contains` allows, with its sides along the corners of
 * the rooms, which are all square.
 */
function middleOfLargestPart(corners: Point[], contains: (point: Point) => boolean): Point {
  const xs = sortedOnce(corners.map(({ x }) => x));
  const ys = sortedOnce(corners.map(({ y }) => y));
  let largest = 0;
  let middle = corners[0];

  for (const [left, right] of pairs(xs)) {
    for (const [bottom, top] of pairs(ys)) {
      const area = (right - left) * (top - bottom);
      const fits = between(xs, left, right).every((x) =>
        between(ys, bottom, top).every((y) => contains({ x, y })),
      );
      if (area > largest && fits) {
        largest = area;
        middle = { x: (left + right) / 2, y: (bottom + top) / 2 };
      }
    }
  }
  return middle;
}

function sortedOnce(values: number[]): number[] {
  return [...new Set(values)].toSorted((a, b) => a - b);
}

function pairs(values: number[]): [number, number][] {
  return values.flatMap((low, index) =>
    values.slice(index + 1).map((high): [number, number] => [low, high]),
  );
}

/** The middle of each step from `low` to `high`. */
function between(values: number[], low: number, high: number): number[] {
  const steps = values.filter((value) => value >= low && value <= high);
  return steps.slice(1).map((value, index) => (value + steps[index]) / 2);
}

/** Counts the walls to the right of the point: an odd number means it is inside. */
function isInside(outline: Point[], { x, y }: Point): boolean {
  return (
    outline.filter((from, index) => {
      const to = outline[(index + 1) % outline.length];
      return from.y > y !== to.y > y && from.x > x;
    }).length %
      2 ===
    1
  );
}

/** Closer than this, two points of the path look the same on the screen. */
const pathStep = 120;

/** The way the robot went, for the `d` of an SVG path. */
export function drawPath(strokes: number[][]): string {
  return strokes
    .map(([, ...coordinates]) => {
      let drawn = "";
      let last: Point | undefined;
      for (let index = 0; index < coordinates.length; index += 2) {
        const point = { x: coordinates[index], y: coordinates[index + 1] };
        const isEnd = index === coordinates.length - 2;
        if (
          last === undefined ||
          isEnd ||
          Math.hypot(point.x - last.x, point.y - last.y) > pathStep
        ) {
          drawn += `${last === undefined ? "M" : "L"}${point.x} ${-point.y}`;
          last = point;
        }
      }
      return drawn;
    })
    .join("");
}
