import { clamp } from "@ui-sdk/core/number";
import { useId, type PointerEvent, type ReactNode } from "react";
import { formatTime } from "@/lib/format";
import { t } from "@/lib/i18n";
import { hour } from "./current-hour";
import type { Forecast } from "./forecast";
import { startOf } from "./forecast-readings";
import { percentFromTop, type HourlyScale } from "./hourly-scale";
import type { Series } from "./weather-metrics";

interface HourlyChartProps {
  /** One for each hour. Empty until the forecast arrives. */
  hours: Forecast[];
  /** Undefined until some hour has a value. */
  series: Series | undefined;
  /** Drawn above every few hours: the condition, or where the wind blows. */
  marker: (entry: Forecast) => ReactNode;
  isNight: ((timestamp: number) => boolean) | undefined;
  label: string;
  /** The hour under the pointer, or the one chosen with the keyboard. */
  selected: number | undefined;
  onSelect: (index: number | undefined) => void;
  /** Reads an hour to screen readers. */
  describe: (index: number) => string;
}

/**
 * Hours apart, for the markers above the chart. Each stands over the middle of its
 * hours, so the first and the last stay within the chart.
 */
const markerEvery = 3;

export function HourlyChart(props: HourlyChartProps) {
  const { hours, series, marker, isNight, label, selected, onSelect, describe } = props;
  const last = hours.length - 1;

  const selectUnderPointer = (event: PointerEvent<HTMLElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * hours.length);
    onSelect(series ? clamp(index, 0, last) : undefined);
  };

  return (
    <div className="mt-6 mr-11 mb-8">
      <Markers hours={hours} marker={marker} />
      <div className="relative mt-3 h-56 rounded-sm outline-offset-4 outline-ink-muted has-focus-visible:outline-2 md:h-72">
        {isNight && <NightBands hours={hours} isNight={isNight} />}

        {series && (
          <>
            <ValueAxis series={series} />
            <TimeAxis hours={hours} />
            {series.kind === "bars" ? (
              <Bars series={series} selected={selected} />
            ) : (
              <Lines series={series} />
            )}
          </>
        )}

        {series && selected !== undefined && (
          <SelectedHour series={series} index={selected} count={hours.length} />
        )}

        {/* A ui-sdk Slider would stop the page from scrolling when a touch starts on the chart. */}
        <input
          type="range"
          className="sr-only"
          aria-label={label}
          aria-valuetext={
            series ? describe(selected ?? 0) : t({ en: "Unavailable", it: "Non disponibile" })
          }
          disabled={!series}
          min={0}
          max={Math.max(last, 0)}
          value={selected ?? 0}
          onChange={(event) => onSelect(event.currentTarget.valueAsNumber)}
          onFocus={() => onSelect(0)}
          onBlur={() => onSelect(undefined)}
        />
        <div
          className="absolute inset-0 touch-pan-y"
          onPointerDown={selectUnderPointer}
          onPointerMove={selectUnderPointer}
          onPointerLeave={() => onSelect(undefined)}
          onPointerCancel={() => onSelect(undefined)}
        />
      </div>
    </div>
  );
}

function middleOf(index: number, count: number): string {
  return `${((index + 0.5) / count) * 100}%`;
}

function Markers({ hours, marker }: Pick<HourlyChartProps, "hours" | "marker">) {
  return (
    <div aria-hidden="true" className="relative h-6">
      {hours.map(
        (entry, index) =>
          index % markerEvery === Math.floor(markerEvery / 2) && (
            <span
              key={entry.datetime}
              className="absolute top-0 flex -translate-x-1/2"
              style={{ left: middleOf(index, hours.length) }}
            >
              {marker(entry)}
            </span>
          ),
      )}
    </div>
  );
}

/** A lighter band for each stretch of hours that starts with the sun down. */
function NightBands({ hours, isNight }: { hours: Forecast[]; isNight: (time: number) => boolean }) {
  const nights: { from: number; length: number }[] = [];
  hours.forEach((entry, index) => {
    if (!isNight(startOf(entry) + hour / 2)) {
      return;
    }
    const current = nights.at(-1);
    if (current && current.from + current.length === index) {
      current.length += 1;
    } else {
      nights.push({ from: index, length: 1 });
    }
  });

  return (
    <div aria-hidden="true">
      {nights.map(({ from, length }) => (
        <div
          key={from}
          className="absolute inset-y-0 bg-ink/4"
          style={{
            left: `${(from / hours.length) * 100}%`,
            width: `${(length / hours.length) * 100}%`,
          }}
        />
      ))}
    </div>
  );
}

function Bars({ series, selected }: { series: Series; selected: number | undefined }) {
  const { values, scale, color } = series;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
      {values.map((value, index) => (
        <div key={index} className="flex h-full flex-1 items-end px-0.5">
          {value !== undefined && value > 0 && (
            <div
              className={`w-full rounded-t-xs transition-opacity ${selected === undefined || selected === index ? "" : "opacity-35"}`}
              style={{
                height: `${100 - percentFromTop(scale, value)}%`,
                backgroundColor: color,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** Joins the middles of the hours, and runs flat to the edges of the chart. */
function outline(values: (number | undefined)[], scale: HourlyScale): string | undefined {
  const points = values.flatMap((value, index) =>
    value === undefined ? [] : [{ x: index + 0.5, y: percentFromTop(scale, value) }],
  );
  if (points.length === 0) {
    return undefined;
  }
  const edges = [
    { x: 0, y: points[0].y },
    ...points,
    { x: values.length, y: points[points.length - 1].y },
  ];
  return edges.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join("");
}

function Lines({ series }: { series: Series }) {
  const fillId = useId();
  const { values, secondary, scale, color } = series;
  const line = outline(values, scale);
  const dashed = secondary && outline(secondary, scale);
  const width = values.length;

  return (
    <svg
      viewBox={`0 0 ${width} 100`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    >
      <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor={color} stopOpacity={0.28} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
      {line && <path d={`${line}L${width} 100L0 100Z`} fill={`url(#${fillId})`} />}
      {dashed && (
        <path
          d={dashed}
          fill="none"
          stroke={color}
          strokeOpacity={0.7}
          strokeWidth={1.5}
          strokeDasharray="4 4"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
      {line && (
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}

interface SelectedHourProps {
  series: Series;
  index: number;
  count: number;
}

function SelectedHour({ series, index, count }: SelectedHourProps) {
  const value = series.values[index];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 w-px bg-ink"
      style={{ left: middleOf(index, count) }}
    >
      {series.kind === "line" && value !== undefined && (
        <span
          className="absolute left-0 size-3 -translate-1/2 rounded-full border-2 border-canvas"
          style={{ top: `${percentFromTop(series.scale, value)}%`, backgroundColor: series.color }}
        />
      )}
    </div>
  );
}

/** The lines run on over the margin of the chart, so they end with the content, over their labels. */
function ValueAxis({ series }: { series: Series }) {
  const { scale, formatTick, unit } = series;

  return (
    <div aria-hidden="true">
      {scale.ticks.map((tick, index) => (
        <div
          key={tick}
          className="absolute -right-11 left-0 border-t border-ink/10 text-label text-ink-muted tabular-nums"
          style={{ top: `${percentFromTop(scale, tick)}%` }}
        >
          <span className="absolute top-1 right-0 text-right whitespace-nowrap">
            {formatTick(tick)}
            {index === 0 && unit && <span className="block">{unit}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

/** The first hour with room for half a label before it, so none hangs past the start of the chart. */
const firstMark = 3;

/** A mark every six hours, at the start of the hour. */
function TimeAxis({ hours }: { hours: Forecast[] }) {
  return (
    <div aria-hidden="true">
      {hours.map((entry, index) => {
        const start = startOf(entry);
        const isMark = index >= firstMark && new Date(start).getHours() % 6 === 0;
        return (
          isMark && (
            <div
              key={entry.datetime}
              className="absolute inset-y-0 border-l border-dashed border-ink/10"
              style={{ left: `${(index / hours.length) * 100}%` }}
            >
              <span className="absolute top-full mt-2 -translate-x-1/2 text-label whitespace-nowrap text-ink-muted tabular-nums">
                {formatTime(start)}
              </span>
            </div>
          )
        );
      })}
    </div>
  );
}
