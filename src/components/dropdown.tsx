import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";

interface DropdownProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: NoInfer<T>;
  onChange: (value: NoInfer<T>) => void;
}

/** An outlined button that opens the options under its end, as the period of a report. */
export function Dropdown<T extends string>({ label, options, value, onChange }: DropdownProps<T>) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(next) => {
        const chosen = options.find((option) => option.value === next);
        if (chosen) {
          onChange(chosen.value);
        }
      }}
    >
      <SelectTrigger
        aria-label={label}
        className="h-11 min-w-0 rounded-md border-2 border-line bg-transparent px-4 text-detail"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" className="bg-raised">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="min-h-11 text-detail">
            {option.label}
            <SelectItemIndicator />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
