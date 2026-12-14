import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { t } from "@/lib/i18n";
import type { EnergyPeriod } from "./energy-history";

const periods: { value: EnergyPeriod; label: string }[] = [
  { value: "day", label: t({ en: "Day", it: "Giorno" }) },
  { value: "week", label: t({ en: "Week", it: "Settimana" }) },
  { value: "month", label: t({ en: "Month", it: "Mese" }) },
  { value: "year", label: t({ en: "Year", it: "Anno" }) },
];

interface EnergyPeriodPickerProps {
  value: EnergyPeriod;
  onChange: (period: EnergyPeriod) => void;
}

export function EnergyPeriodPicker({ value, onChange }: EnergyPeriodPickerProps) {
  return (
    <Select
      items={periods}
      value={value}
      onValueChange={(period) => {
        const chosen = periods.find((option) => option.value === period);
        if (chosen) {
          onChange(chosen.value);
        }
      }}
    >
      <SelectTrigger
        aria-label={t({ en: "Period", it: "Periodo" })}
        className="h-11 min-w-0 rounded-md border-2 border-line bg-transparent px-4 text-detail"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" className="bg-raised">
        {periods.map(({ value: period, label }) => (
          <SelectItem key={period} value={period} className="min-h-11 text-detail">
            {label}
            <SelectItemIndicator />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
