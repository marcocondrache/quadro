import type { Icon } from "@phosphor-icons/react";
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control";

interface ChoiceTilesProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string; icons: readonly Icon[] }[];
  value: T;
  onChange: (value: T) => void;
}

/** A choice among a few options that an icon tells apart faster than words, two in a row. */
export function ChoiceTiles<T extends string>(props: ChoiceTilesProps<T>) {
  const { label, options, value, onChange } = props;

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
      className="grid w-full grid-cols-2 gap-2 rounded-none border-0 bg-transparent p-0"
    >
      {options.map(({ value: option, label: name, icons }) => (
        <SegmentedControlItem
          key={option}
          value={option}
          className="h-auto min-h-20 flex-col items-start justify-between gap-3 rounded-md border-0 bg-elevated/60 p-3 text-left text-detail whitespace-normal text-ink transition-[background-color] duration-200 hover:bg-elevated data-checked:bg-accent"
        >
          <span className="flex gap-1.5" aria-hidden="true">
            {icons.map((TileIcon) => (
              <TileIcon key={TileIcon.displayName} weight="fill" className="size-6" />
            ))}
          </span>
          {name}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
