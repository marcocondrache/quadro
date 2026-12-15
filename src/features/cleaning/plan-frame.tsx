import { type CSSProperties, type ReactNode, useId } from "react";
import { type Box, boundsOf, type FloorPlan, type PlanRoom, type Point } from "./floor-plan";

/** In millimeters, like the plan. */
const wallThickness = 110;
const wallInset = wallThickness / 2;

/** The plan with its outer walls, which are drawn astride the edge of the rooms. */
function frameOf({ bounds }: FloorPlan): Box {
  return {
    left: bounds.left - wallInset,
    top: bounds.top + wallInset,
    width: bounds.width + wallThickness,
    height: bounds.height + wallThickness,
  };
}

interface PlanFrameProps {
  /** Keeps its place on the page while it is undefined. */
  plan: FloorPlan | undefined;
  className?: string;
  children?: ReactNode;
}

/** As much room as the plan needs to keep its proportions. What is inside goes over the whole plan. */
export function PlanFrame({ plan, className = "", children }: PlanFrameProps) {
  const frame = plan && frameOf(plan);

  return (
    <div
      className={`@container-size flex h-(--plan-height) items-center justify-center ${className}`}
    >
      {frame && (
        <div
          className="relative w-(--plan-width) transition-opacity duration-300 ease-out starting:opacity-0"
          style={
            {
              "--plan-width": `min(100cqw, 100cqh * ${frame.width / frame.height})`,
              aspectRatio: `${frame.width} / ${frame.height}`,
            } as CSSProperties
          }
        >
          {children}
        </div>
      )}
    </div>
  );
}

function percent(part: number, whole: number): string {
  return `${(part / whole) * 100}%`;
}

/** Where a point of the plan is in its `PlanFrame`. */
export function placeAt(plan: FloorPlan, { x, y }: Point) {
  const frame = frameOf(plan);
  return { left: percent(x - frame.left, frame.width), top: percent(frame.top - y, frame.height) };
}

/** Puts an element over a room and cuts it to its shape, so only the room itself reacts to a tap. */
export function placeOverRoom(plan: FloorPlan, { outline }: PlanRoom): CSSProperties {
  const frame = frameOf(plan);
  const box = boundsOf(outline);
  const corners = outline.map(
    ({ x, y }) => `${percent(x - box.left, box.width)} ${percent(box.top - y, box.height)}`,
  );

  return {
    ...placeAt(plan, { x: box.left, y: box.top }),
    width: percent(box.width, frame.width),
    height: percent(box.height, frame.height),
    clipPath: `polygon(${corners.join(", ")})`,
  };
}

function drawOutline({ outline }: PlanRoom): string {
  return `M${outline.map(({ x, y }) => `${x} ${-y}`).join("L")}Z`;
}

/** Two rows of boards, whose ends don't meet, and one tile. */
const boards = { width: 1800, height: 440, joints: "M0 0H1800M0 220H1800M450 0V220M1350 220V440" };
const tiles = { width: 600, height: 600, joints: "M0 0H600M0 0V600" };

interface FloorPatternProps {
  id: string;
  width: number;
  height: number;
  joints: string;
  turned?: boolean;
}

function FloorPattern({ id, width, height, joints, turned = false }: FloorPatternProps) {
  return (
    <pattern
      id={id}
      width={width}
      height={height}
      patternUnits="userSpaceOnUse"
      patternTransform={turned ? "rotate(90)" : undefined}
    >
      <path d={joints} fill="none" strokeWidth={20} className="stroke-ink/7" />
    </pattern>
  );
}

const dock = { depth: 400, width: 460, fromRobot: 330 };

interface PlanLinesProps {
  plan: FloorPlan;
  /** The way the robot went, as `drawPath` draws it. */
  path?: string;
}

/** What stands on the floor, the path of the robot, and the walls over both. */
export function PlanLines({ plan, path }: PlanLinesProps) {
  const { left, top, width, height } = frameOf(plan);
  const id = useId();

  return (
    <svg
      viewBox={`${left} ${-top} ${width} ${height}`}
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    >
      <defs>
        <FloorPattern id={`${id}-boards-across`} {...boards} />
        <FloorPattern id={`${id}-boards-along`} {...boards} turned />
        <FloorPattern id={`${id}-tiles`} {...tiles} />
      </defs>
      {plan.rooms.map(
        (room) =>
          room.floor && (
            <path key={room.id} d={drawOutline(room)} fill={`url(#${id}-${room.floor})`} />
          ),
      )}
      {plan.furniture.map((box) => (
        <rect
          key={`${box.left} ${box.top}`}
          x={box.left}
          y={-box.top}
          width={box.width}
          height={box.height}
          rx={70}
          strokeWidth={24}
          className="fill-ink/4 stroke-ink/12"
        />
      ))}
      {path && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={path} strokeWidth={260} className="stroke-ink/8" />
          <path d={path} strokeWidth={28} className="stroke-ink/60" />
        </g>
      )}
      {plan.rooms.map((room) => (
        <path
          key={room.id}
          d={drawOutline(room)}
          fill="none"
          strokeWidth={wallThickness}
          strokeLinejoin="round"
          className="stroke-wall"
        />
      ))}
      {plan.doors.map(([from, to]) => (
        <line
          key={`${from.x} ${from.y} ${to.x} ${to.y}`}
          x1={from.x}
          y1={-from.y}
          x2={to.x}
          y2={-to.y}
          strokeWidth={wallThickness + 20}
          className="stroke-raised"
        />
      ))}
      {plan.dock && (
        <rect
          x={-dock.fromRobot - dock.depth / 2}
          y={-dock.width / 2}
          width={dock.depth}
          height={dock.width}
          rx={70}
          strokeWidth={24}
          className="fill-elevated stroke-control"
          transform={`translate(${plan.dock.x} ${-plan.dock.y}) rotate(${-plan.dock.angle})`}
        />
      )}
    </svg>
  );
}
