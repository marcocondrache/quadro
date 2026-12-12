import { useId } from "react";
import layout from "@/assets/energy-house.json";
import type { EnergyFlow } from "./energy-flows";

interface EnergyCableProps {
  points: number[][];
  flow: EnergyFlow;
  /** Fades the start of the cable, where it leaves the picture. */
  fadeStart?: boolean;
}

/** Lights up a cable of the artwork, with a pulse that runs the way the energy goes. */
export function EnergyCable({ points, flow, fadeStart = false }: EnergyCableProps) {
  const fadeId = useId();
  const path = `M${points.map((point) => point.join(" ")).join("L")}`;
  const [start, end] = points;

  return (
    <g
      fill="none"
      strokeWidth={layout.cableWidth}
      stroke={fadeStart ? `url(#${fadeId})` : flow.color}
    >
      {fadeStart && (
        <linearGradient
          id={fadeId}
          gradientUnits="userSpaceOnUse"
          x1={start[0]}
          y1={start[1]}
          x2={end[0]}
          y2={end[1]}
        >
          <stop offset="0.1" stopColor={flow.color} stopOpacity={0} />
          <stop offset="0.7" stopColor={flow.color} />
        </linearGradient>
      )}
      <path d={path} className="opacity-30 motion-reduce:opacity-100" />
      <path
        d={path}
        pathLength={100}
        strokeDasharray="35 135"
        className="animate-energy-flow motion-reduce:hidden"
        style={{ animationDirection: flow.reversed ? "reverse" : "normal" }}
      />
    </g>
  );
}
