import { useId } from "react";

interface FlowLineProps {
  points: number[][];
  width: number;
  color: string;
  /** Runs from the last point to the first. */
  reversed?: boolean;
  /** Fades the start of the line, where it leaves the picture. */
  fadeStart?: boolean;
  /** How long a pulse takes from one end to the other. */
  seconds?: number;
}

/** Lights up a cable or a pipe of the artwork, with a pulse that runs the way the energy goes. */
export function FlowLine({
  points,
  width,
  color,
  reversed = false,
  fadeStart = false,
  seconds = 2,
}: FlowLineProps) {
  const fadeId = useId();
  const path = `M${points.map((point) => point.join(" ")).join("L")}`;
  const [start, end] = points;

  return (
    <g fill="none" strokeWidth={width} stroke={fadeStart ? `url(#${fadeId})` : color}>
      {fadeStart && (
        <linearGradient
          id={fadeId}
          gradientUnits="userSpaceOnUse"
          x1={start[0]}
          y1={start[1]}
          x2={end[0]}
          y2={end[1]}
        >
          <stop offset="0.1" stopColor={color} stopOpacity={0} />
          <stop offset="0.7" stopColor={color} />
        </linearGradient>
      )}
      <path d={path} className="opacity-30 motion-reduce:opacity-100" />
      <path
        d={path}
        pathLength={100}
        strokeDasharray="35 135"
        className="animate-energy-flow motion-reduce:hidden"
        style={{
          animationDirection: reversed ? "reverse" : "normal",
          animationDuration: `${seconds}s`,
        }}
      />
    </g>
  );
}
