import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";

interface SegmentedProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** A choice among a few options, outlined, with a lighter fill on the one chosen. */
export function Segmented<T extends string>(props: SegmentedProps<T>) {
  const { label, options, value, onChange, className = "" } = props;

  return (
    <SegmentedControl
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const chosen = options.find((option) => option.value === next);
        if (chosen) {
          onChange(chosen.value);
        }
      }}
      className={`relative isolate grid auto-cols-fr grid-flow-col rounded-md border-2 border-line p-0.5 ${className}`}
    >
      <SegmentedControlIndicator className="absolute top-(--segmented-control-indicator-top) left-0 -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) translate-x-(--segmented-control-indicator-left) rounded-[0.25rem] bg-elevated transition-[translate,width] duration-200 not-data-visible:hidden data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
      {options.map((option) => (
        <SegmentedControlItem
          key={option.value}
          value={option.value}
          className="h-10 min-w-0 rounded-[0.25rem] border-0 bg-transparent px-3 text-detail text-ink-muted transition-colors duration-200 data-checked:text-ink"
        >
          {option.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
