import type { FloorPlan, Pose } from "./floor-plan";
import { placeAt } from "./plan-frame";

interface RobotMarkerProps {
  plan: FloorPlan;
  pose: Pose;
  /** Sends out a ring while the robot is at work. */
  working: boolean;
}

/** The robot seen from above, larger than life so it can be found on a phone. */
export function RobotMarker({ plan, pose, working }: RobotMarkerProps) {
  const { left, top } = placeAt(plan, pose);

  return (
    // As large as the plan, so moving it by percents goes through the compositor. The map comes
    // every 3 seconds during a cleaning, and the robot takes as long to get there.
    <div
      className="pointer-events-none absolute inset-0 transition-transform duration-3000 ease-linear motion-reduce:transition-none"
      style={{ transform: `translate(${left}, ${top})` }}
      aria-hidden="true"
    >
      <div className="absolute top-0 left-0 size-6 -translate-1/2 md:size-7">
        {working && (
          <span className="absolute inset-0 rounded-full bg-ink/40 [animation-duration:2.4s] motion-safe:animate-ping" />
        )}
        <svg
          viewBox="-50 -50 100 100"
          className="relative size-full rounded-full shadow-md"
          style={{ rotate: `${-pose.angle}deg` }}
        >
          <circle r={48} className="fill-ink stroke-canvas" strokeWidth={4} />
          <path
            d="M20 -32A38 38 0 0 1 20 32"
            fill="none"
            strokeWidth={7}
            strokeLinecap="round"
            className="stroke-control"
          />
          <circle r={14} className="fill-elevated" />
        </svg>
      </div>
    </div>
  );
}
