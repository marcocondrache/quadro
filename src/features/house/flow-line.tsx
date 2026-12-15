import { type CSSProperties, useId } from "react";
import { usePlaybackRate } from "./use-playback-rate";

/** From the head of a pulse to the head of the next, in the pixels of the artwork. */
const pulseSpacing = 300;
/** How long a pulse takes to reach where the one before it was, at the usual speed. */
const pulseSeconds = 1.4;

/** A pulse is a pile of dashes that start at its head: they add up to a light whose tail thins out. */
const pulseLengths = [190, 160, 130, 100, 72, 46];

/** The light around the line, as wide as these many lines. A pile of strokes, as a blur would be drawn again on every frame. */
const glowWidths = [1.6, 2.2, 2.8, 3.4, 4];

function dashes(length: number): string {
  return `${length} ${pulseSpacing - length}`;
}

interface FlowLineProps {
  points: number[][];
  width: number;
  color: string;
  /** While false the line is dark. It stays on the page to fade in and out. */
  flowing?: boolean;
  /** Runs from the last point to the first. */
  reversed?: boolean;
  /** Fades the start of the line, where it leaves the picture. */
  fadeStart?: boolean;
  /** How many times the usual speed the pulses run at. */
  speed?: number;
  /** Where the pulses start, as a part of the space between them, to set apart two lines side by side. */
  phase?: number;
}

/** Lights up a cable or a pipe of the artwork, with pulses that run the way the energy goes. */
export function FlowLine({
  points,
  width,
  color,
  flowing = true,
  reversed = false,
  fadeStart = false,
  speed = 1,
  phase = 0,
}: FlowLineProps) {
  const maskId = useId();
  const pulses = usePlaybackRate<SVGGElement>(speed);
  // Drawn against the flow: a dash starts at the head of its pulse, whatever its length.
  const path = `M${(reversed ? points : points.toReversed()).join("L")}`;

  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      mask={fadeStart ? `url(#${maskId})` : undefined}
      data-flowing={flowing || undefined}
      className="invisible opacity-0 transition-[opacity,visibility,color] duration-500 ease-out data-flowing:visible data-flowing:opacity-100"
      style={{ color }}
    >
      {fadeStart && <FadeMask id={maskId} from={points[0]} to={points[1]} />}
      {glowWidths.map((lines) => (
        <path
          key={lines}
          d={path}
          strokeWidth={lines * width}
          strokeLinecap="round"
          opacity={0.04}
        />
      ))}
      <path d={path} strokeWidth={width} className="opacity-30 motion-reduce:opacity-100" />
      <g
        ref={pulses}
        className="animate-energy-flow motion-reduce:hidden"
        style={
          {
            "--pulse-start": `${-pulseSpacing}px`,
            animationDuration: `${pulseSeconds}s`,
            animationDelay: `${-phase * pulseSeconds}s`,
            animationPlayState: flowing ? undefined : "paused",
          } as CSSProperties
        }
      >
        {pulseLengths.map((length) => (
          <path
            key={length}
            d={path}
            strokeWidth={width}
            strokeDasharray={dashes(length)}
            opacity={0.2}
          />
        ))}
        <path
          d={path}
          strokeWidth={0.35 * width}
          strokeLinecap="round"
          strokeDasharray={dashes(34)}
          className="stroke-white/80"
        />
      </g>
    </g>
  );
}

function FadeMask({ id, from, to }: { id: string; from: number[]; to: number[] }) {
  const gradientId = useId();

  return (
    <>
      <linearGradient
        id={gradientId}
        gradientUnits="userSpaceOnUse"
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
      >
        <stop offset="0.1" stopColor="white" stopOpacity={0} />
        <stop offset="0.7" stopColor="white" />
      </linearGradient>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
        <rect width="100%" height="100%" stroke="none" fill={`url(#${gradientId})`} />
      </mask>
    </>
  );
}
