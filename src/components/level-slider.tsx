import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import { useState } from "react";
import { tapHaptic } from "@/lib/haptics";

interface LevelSliderProps<T extends string> {
  label: string;
  /** From the lowest to the highest. */
  levels: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** A setting with a few levels, as a slider that stops on each and names the one it is on. */
export function LevelSlider<T extends string>(props: LevelSliderProps<T>) {
  const { label, levels, value, onChange } = props;
  /** Where the thumb is during a drag, sent only once it is let go. */
  const [dragged, setDragged] = useState<number>();
  const level =
    dragged ??
    Math.max(
      0,
      levels.findIndex((option) => option.value === value),
    );
  const nameOf = (index: number) => levels[index]?.label ?? "";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-detail">
        <span aria-hidden="true">{label}</span>
        <span className="text-ink-muted" aria-hidden="true">
          {nameOf(level)}
        </span>
      </div>
      <Slider
        value={level}
        min={0}
        max={levels.length - 1}
        step={1}
        format={nameOf}
        onValueChange={(next) => {
          if (next !== level) {
            tapHaptic();
          }
          setDragged(next);
        }}
        onValueCommit={(next) => {
          setDragged(undefined);
          const chosen = levels[next];
          if (chosen && chosen.value !== value) {
            onChange(chosen.value);
          }
        }}
      >
        {/* The inset keeps the thumb on the track at either end. */}
        <SliderControl className="flex h-11 items-center px-2.5">
          <SliderTrack className="h-1 w-full rounded-full bg-elevated">
            <SliderIndicator className="h-full rounded-full bg-accent" />
            {levels.map((option, index) => (
              <span
                key={option.value}
                className={`absolute top-1/2 size-2 -translate-1/2 rounded-full ${index <= level ? "bg-accent" : "bg-elevated"}`}
                style={{ left: `${(index / (levels.length - 1)) * 100}%` }}
              />
            ))}
            <SliderThumb
              aria-label={label}
              className="size-6 rounded-full border-0 bg-ink shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink-muted"
            />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </div>
  );
}
