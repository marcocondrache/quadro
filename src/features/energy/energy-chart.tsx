import type { PointerEvent } from "react";
import { formatDay, formatTime, formatWeekday } from "@/lib/format";
import { formatLocale, t } from "@/lib/i18n";
import { chartScale, percentFromTop } from "./chart-scale";
import { EnergyBars } from "./energy-bars";
import { formatMonthInitial, formatSlot } from "./energy-format";
import type { EnergyPeriod, EnergySlot } from "./energy-history";
import type { EnergySubject } from "./energy-subjects";
import { ForecastLine } from "./forecast-line";
import { PowerAreas } from "./power-areas";
import type { ForecastHour } from "./solar-forecast";

interface EnergyChartProps {
  /** Empty until the history arrives. */
  slots: EnergySlot[];
  period: EnergyPeriod;
  subject: EnergySubject;
  label: string;
  /** The slot under the pointer, or the one chosen with the keyboard. */
  selected: number | undefined;
  onSelect: (index: number | undefined) => void;
  /** Reads a slot to screen readers. */
  describe: (index: number) => string;
  /** The solar power expected through the day, dashed over the chart of a day. */
  forecast?: ForecastHour[];
}

export function EnergyChart(props: EnergyChartProps) {
  const { slots, period, subject, label, selected, onSelect, describe, forecast } = props;
  const forecastHours = period === "day" && slots.length > 0 ? forecast : undefined;
  const forecastPeak = Math.max(0, ...(forecastHours ?? []).map(({ kwh }) => kwh));
  const scale = chartScale(slots, subject, forecastPeak);
  const latest = slots.findLastIndex(({ paths }) => paths !== undefined);
  const hasData = latest >= 0;

  const selectUnderPointer = (event: PointerEvent<HTMLElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * slots.length);
    onSelect(hasData ? Math.min(Math.max(index, 0), latest) : undefined);
  };

  return (
    <div className="relative mt-8 mr-11 mb-8 h-64 rounded-sm outline-offset-4 outline-ink-muted has-focus-visible:outline-2 md:h-80">
      {period === "day" ? (
        <PowerAreas slots={slots} subject={subject} scale={scale} />
      ) : (
        <EnergyBars slots={slots} subject={subject} scale={scale} selected={selected} />
      )}

      {forecastHours && (
        <ForecastLine
          hours={forecastHours}
          from={slots[0].start}
          slotCount={slots.length}
          scale={scale}
        />
      )}

      {hasData && (
        <>
          <ValueAxis scale={scale} unit={period === "day" ? "kW" : "kWh"} />
          <TimeAxis slots={slots} period={period} />
        </>
      )}

      {period === "day" && selected !== undefined && (
        <div
          className="absolute inset-y-0 w-px bg-ink"
          style={{ left: `${((selected + 0.5) / slots.length) * 100}%` }}
        />
      )}

      {selected !== undefined && slots[selected] && (
        <SelectedMoment
          label={formatSlot(slots[selected].start, period)}
          position={(selected + 0.5) / slots.length}
        />
      )}

      {/* A ui-sdk Slider would stop the page from scrolling when a touch starts on the chart. */}
      <input
        type="range"
        className="sr-only"
        aria-label={label}
        aria-valuetext={
          hasData ? describe(selected ?? latest) : t({ en: "Unavailable", it: "Non disponibile" })
        }
        disabled={!hasData}
        min={0}
        max={Math.max(latest, 0)}
        value={selected ?? Math.max(latest, 0)}
        onChange={(event) => onSelect(event.currentTarget.valueAsNumber)}
        onFocus={() => onSelect(latest)}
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
  );
}

/**
 * When the slot under the pointer is, above it. Shifted by as much of its width as
 * the slot is far along the chart, so it never runs past either end.
 */
function SelectedMoment({ label, position }: { label: string; position: number }) {
  return (
    <span
      aria-hidden="true"
      className="absolute bottom-full mb-1.5 text-label whitespace-nowrap tabular-nums"
      style={{ left: `${position * 100}%`, translate: `${-position * 100}% 0` }}
    >
      {label}
    </span>
  );
}

/** The lines run on over the margin of the chart, so they end with the content, over their labels. */
function ValueAxis({ scale, unit }: { scale: ReturnType<typeof chartScale>; unit: string }) {
  return (
    <div aria-hidden="true">
      {scale.ticks.map((tick, index) => (
        <div
          key={tick}
          className="absolute -right-11 left-0 border-t border-ink/10 text-label text-ink-muted tabular-nums"
          style={{ top: `${percentFromTop(scale, tick)}%` }}
        >
          <span className="absolute top-1 right-0 text-right">
            {Math.abs(tick).toLocaleString(formatLocale)}
            {index === 0 && <span className="block">{unit}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

function TimeAxis({ slots, period }: Pick<EnergyChartProps, "slots" | "period">) {
  return (
    <div aria-hidden="true">
      {timeMarks(slots, period).map(({ position, label }) => (
        <div
          key={position}
          className={`absolute inset-y-0 ${period === "day" ? "border-l border-dashed border-ink/10" : ""}`}
          style={{ left: `${(position / slots.length) * 100}%` }}
        >
          <span className="absolute top-full mt-2 -translate-x-1/2 text-label whitespace-nowrap text-ink-muted tabular-nums">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Positions are in slots, from the start of the chart. */
function timeMarks(slots: EnergySlot[], period: EnergyPeriod) {
  return slots.flatMap(({ start }, index) => {
    const middle = index + 0.5;
    if (period === "week") {
      return [{ position: middle, label: formatWeekday(start) }];
    }
    if (period === "month") {
      // Every week back from today, but the first: its label would hang past the start of the chart.
      return index > 1 && index % 7 === 1 ? [{ position: middle, label: formatDay(start) }] : [];
    }
    if (period === "year") {
      return [{ position: middle, label: formatMonthInitial(start) }];
    }
    const time = new Date(start);
    const isMark = time.getMinutes() === 0 && [6, 12, 18].includes(time.getHours());
    return isMark ? [{ position: index, label: formatTime(start) }] : [];
  });
}
