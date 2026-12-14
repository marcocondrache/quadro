import { clamp } from "@ui-sdk/core/number";
import { createElement, useId, type PointerEvent } from "react";
import { formatTime } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { Forecast } from "./forecast";
import { startOf } from "./forecast-readings";
import { percentFromTop, temperatureScale, type TemperatureScale } from "./temperature-scale";
import { conditionIcon } from "./weather-conditions";
import { formatTemperature } from "./weather-format";

interface TemperatureChartProps {
  /** One for each hour, from the current one. Empty until the forecast arrives. */
  hours: Forecast[];
  label: string;
  /** The hour under the pointer, or the one chosen with the keyboard. */
  selected: number | undefined;
  onSelect: (index: number | undefined) => void;
  /** Reads an hour to screen readers. */
  describe: (index: number) => string;
}

/** Hours apart, for the icons of the conditions above the chart. */
const conditionEvery = 3;

/** The temperature through the coming hours, over the chance of rain of each one. */
export function TemperatureChart(props: TemperatureChartProps) {
  const { hours, label, selected, onSelect, describe } = props;
  const temperatures = hours.flatMap(({ temperature }) =>
    typeof temperature === "number" ? [temperature] : [],
  );
  const hasData = temperatures.length > 0;
  const scale = hasData ? temperatureScale(temperatures) : undefined;
  const last = hours.length - 1;

  const selectUnderPointer = (event: PointerEvent<HTMLElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * hours.length);
    onSelect(hasData ? clamp(index, 0, last) : undefined);
  };

  return (
    <div className="mt-6 mr-11 mb-8">
      <Conditions hours={hours} />
      <div className="relative mt-3 h-48 rounded-sm outline-offset-4 outline-ink-muted has-focus-visible:outline-2 md:h-64">
        <RainBars hours={hours} selected={selected} />

        {scale && (
          <>
            <ValueAxis scale={scale} />
            <TimeAxis hours={hours} />
            <TemperatureLine hours={hours} scale={scale} />
          </>
        )}

        {scale && selected !== undefined && (
          <SelectedHour
            hour={hours[selected]}
            index={selected}
            count={hours.length}
            scale={scale}
          />
        )}

        {/* A ui-sdk Slider would stop the page from scrolling when a touch starts on the chart. */}
        <input
          type="range"
          className="sr-only"
          aria-label={label}
          aria-valuetext={
            hasData ? describe(selected ?? 0) : t({ en: "Unavailable", it: "Non disponibile" })
          }
          disabled={!hasData}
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

function Conditions({ hours }: { hours: Forecast[] }) {
  return (
    <div aria-hidden="true" className="relative h-6">
      {hours.map(({ datetime, condition }, index) => {
        const icon = index % conditionEvery === 0 && conditionIcon(condition);
        return (
          icon && (
            <span
              key={datetime}
              className="absolute top-0 -translate-x-1/2"
              style={{ left: middleOf(index, hours.length) }}
            >
              {createElement(icon, { weight: "fill", className: "size-6" })}
            </span>
          )
        );
      })}
    </div>
  );
}

/** The chance of rain of each hour, from nothing at the bottom to certain at the top. */
function RainBars({ hours, selected }: { hours: Forecast[]; selected: number | undefined }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-end">
      {hours.map(({ datetime, precipitation_probability: chance }, index) => (
        <div key={datetime} className="flex h-full flex-1 items-end px-px">
          {typeof chance === "number" && chance > 0 && (
            <div
              className={`w-full rounded-t-xs bg-accent ${selected === undefined || selected === index ? "opacity-45" : "opacity-20"}`}
              style={{ height: `${chance}%` }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** Joins the middles of the hours, and runs flat to the edges of the chart. */
function TemperatureLine({ hours, scale }: { hours: Forecast[]; scale: TemperatureScale }) {
  const fillId = useId();
  const points = hours.flatMap(({ temperature }, index) =>
    typeof temperature === "number"
      ? [{ x: index + 0.5, y: percentFromTop(scale, temperature) }]
      : [],
  );
  const edges = [
    { x: 0, y: points[0].y },
    ...points,
    { x: hours.length, y: points[points.length - 1].y },
  ];
  const line = edges.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join("");

  return (
    <svg
      viewBox={`0 0 ${hours.length} 100`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    >
      <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="var(--color-ink)" stopOpacity={0.18} />
        <stop offset="1" stopColor="var(--color-ink)" stopOpacity={0} />
      </linearGradient>
      <path d={`${line}L${hours.length} 100L0 100Z`} fill={`url(#${fillId})`} />
      <path
        d={line}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

interface SelectedHourProps {
  hour: Forecast;
  index: number;
  count: number;
  scale: TemperatureScale;
}

function SelectedHour({ hour, index, count, scale }: SelectedHourProps) {
  const { temperature } = hour;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 w-px bg-ink"
      style={{ left: middleOf(index, count) }}
    >
      {typeof temperature === "number" && (
        <span
          className="absolute left-0 size-2.5 -translate-1/2 rounded-full border-2 border-canvas bg-ink"
          style={{ top: `${percentFromTop(scale, temperature)}%` }}
        />
      )}
    </div>
  );
}

function ValueAxis({ scale }: { scale: TemperatureScale }) {
  return (
    <div aria-hidden="true">
      {scale.ticks.map((tick) => (
        <div
          key={tick}
          className="absolute inset-x-0 border-t border-ink/10 text-label text-ink-muted tabular-nums"
          style={{ top: `${percentFromTop(scale, tick)}%` }}
        >
          <span className="absolute top-1 left-full ml-2">{formatTemperature(tick)}</span>
        </div>
      ))}
    </div>
  );
}

/** A mark every six hours, at the start of the hour. */
function TimeAxis({ hours }: { hours: Forecast[] }) {
  return (
    <div aria-hidden="true">
      {hours.map((entry, index) => {
        const start = startOf(entry);
        const isMark = index > 0 && new Date(start).getHours() % 6 === 0;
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
