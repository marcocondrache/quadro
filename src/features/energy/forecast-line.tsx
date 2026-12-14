import { percentFromTop, type ChartScale } from "./chart-scale";
import type { ForecastHour } from "./solar-forecast";
import { statisticsInterval } from "./statistics";

const slotsPerHour = (60 * 60 * 1000) / statisticsInterval;

interface ForecastLineProps {
  hours: ForecastHour[];
  /** Where the chart starts, and how many 5-minute slots it has. */
  from: number;
  slotCount: number;
  scale: ChartScale;
}

/**
 * The solar power expected through the day, dashed over the power measured. It
 * runs from the hour before the first sun to the hour after the last, so it
 * leaves the night along zero to the axis.
 */
export function ForecastLine({ hours, from, slotCount, scale }: ForecastLineProps) {
  const first = hours.findIndex(({ kwh }) => kwh > 0);
  const last = hours.findLastIndex(({ kwh }) => kwh > 0);
  if (first < 0) {
    return null;
  }

  const points = hours.slice(Math.max(0, first - 1), last + 2).map(({ start, kwh }) => {
    const middle = (start - from) / statisticsInterval + slotsPerHour / 2;
    return `${(middle / slotCount) * 100},${percentFromTop(scale, kwh)}`;
  });

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      aria-hidden="true"
    >
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth={1.5}
        strokeDasharray="4 4"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
