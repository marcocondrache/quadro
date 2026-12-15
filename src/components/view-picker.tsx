import type { Icon } from "@phosphor-icons/react";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { t } from "@/lib/i18n";

interface ViewPickerProps<T extends string> {
  options: readonly { value: T; label: string; icon: Icon }[];
  value: NoInfer<T>;
  onChange: (value: NoInfer<T>) => void;
}

/** What a report shows, as a full-width bar of icons and labels; the icons go on narrow phones. */
export function ViewPicker<T extends string>({ options, value, onChange }: ViewPickerProps<T>) {
  return (
    <SegmentedControl
      aria-label={t({ en: "What to show", it: "Cosa mostrare" })}
      value={value}
      onValueChange={(next) => {
        const chosen = options.find((option) => option.value === next);
        if (chosen) {
          onChange(chosen.value);
        }
      }}
      className="flex w-full gap-0 border-2 border-line bg-transparent p-0 md:max-w-md"
    >
      <SegmentedControlIndicator className="left-0 translate-x-(--segmented-control-indicator-left) rounded-sm border-0 bg-line transition-[translate,width] duration-200 data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
      {options.map(({ value: option, label, icon: OptionIcon }) => (
        <SegmentedControlItem
          key={option}
          value={option}
          className="h-10 gap-1.5 rounded-sm px-2 text-detail transition-colors duration-200"
        >
          <OptionIcon weight="fill" className="size-5 max-[26rem]:hidden" aria-hidden="true" />
          {label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
