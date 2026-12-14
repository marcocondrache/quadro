import type { PointerEvent } from "react";
import { formatDay, formatTime, formatWeekday } from "@/lib/format";
import { chartScale, percentFromTop } from "./chart-scale";
import { EnergyBars } from "./energy-bars";
import type { EnergyPeriod, EnergySlot } from "./energy-history";
import type { EnergySubject } from "./energy-subjects";
import { PowerAreas } from "./power-areas";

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
}

export function EnergyChart(props: EnergyChartProps) {
  const { slots, period, subject, label, selected, onSelect, describe } = props;
  const scale = chartScale(slots, subject);
  const latest = slots.findLastIndex(({ paths }) => paths !== undefined);
  const hasData = latest >= 0;

  const selectUnderPointer = (event: PointerEvent<HTMLElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * slots.length);
    onSelect(hasData ? Math.min(Math.max(index, 0), latest) : undefined);
  };

  return (
    <div className="relative mt-6 mr-11 mb-8 h-64 rounded-sm outline-offset-4 outline-ink-muted has-focus-visible:outline-2 md:h-80">
      {period === "day" ? (
        <PowerAreas slots={slots} subject={subject} scale={scale} />
      ) : (
        <EnergyBars slots={slots} subject={subject} scale={scale} selected={selected} />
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

      {/* A ui-sdk Slider would stop the page from scrolling when a touch starts on the chart. */}
      <input
        type="range"
        className="sr-only"
        aria-label={label}
        aria-valuetext={hasData ? describe(selected ?? latest) : "Non disponibile"}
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

function ValueAxis({ scale, unit }: { scale: ReturnType<typeof chartScale>; unit: string }) {
  return (
    <div aria-hidden="true">
      {scale.ticks.map((tick, index) => (
        <div
          key={tick}
          className="absolute inset-x-0 border-t border-ink/10 text-label text-ink-muted tabular-nums"
          style={{ top: `${percentFromTop(scale, tick)}%` }}
        >
          <span className="absolute top-1 left-full ml-2">
            {Math.abs(tick).toLocaleString("it-IT")}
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
      return index % 7 === 1 ? [{ position: middle, label: formatDay(start) }] : [];
    }
    const time = new Date(start);
    const isMark = time.getMinutes() === 0 && [6, 12, 18].includes(time.getHours());
    return isMark ? [{ position: index, label: formatTime(start) }] : [];
  });
}
