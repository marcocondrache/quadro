import layout from "@/assets/heating-house.json";

const [center, right, top] = layout.fan;

/** Turns a circle of radius 1 around the origin into the opening of the outdoor unit. */
const perspective = [
  right[0] - center[0],
  right[1] - center[1],
  top[0] - center[0],
  top[1] - center[1],
  ...center,
].join(" ");

const blades = [0, 120, 240];
const grille = [0.4, 0.6, 0.8, 0.98];

export function HeatPumpFan({ running }: { running: boolean }) {
  return (
    <g transform={`matrix(${perspective})`}>
      <g className={running ? "animate-fan motion-reduce:animate-none" : undefined}>
        {blades.map((angle) => (
          <path
            key={angle}
            d="M0.1 0C0.15 0.5 0.45 0.85 0.75 0.5C0.95 0.25 0.6 -0.05 0.1 0Z"
            transform={`rotate(${angle})`}
            className="fill-control"
          />
        ))}
      </g>
      <g fill="none" strokeWidth={0.03} className="stroke-ink/40">
        {grille.map((radius) => (
          <circle key={radius} r={radius} />
        ))}
      </g>
      <circle r={0.22} className="fill-grid" />
    </g>
  );
}
