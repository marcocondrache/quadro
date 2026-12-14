import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { t } from "@/lib/i18n";
import { weatherMetrics, type WeatherMetric } from "./weather-metrics";

const metrics: WeatherMetric[] = ["temperature", "rain", "wind"];

interface WeatherMetricPickerProps {
  value: WeatherMetric;
  onChange: (metric: WeatherMetric) => void;
}

/** Like the picker of the energy page, so the two reports read alike. */
export function WeatherMetricPicker({ value, onChange }: WeatherMetricPickerProps) {
  return (
    <SegmentedControl
      aria-label={t({ en: "What to show", it: "Cosa mostrare" })}
      value={value}
      onValueChange={(metric) => metric && onChange(metric)}
      className="flex w-full gap-0 border-2 border-line bg-transparent p-0 md:max-w-md"
    >
      <SegmentedControlIndicator className="rounded-sm border-0 bg-line transition-[left,width] duration-200 data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
      {metrics.map((metric) => {
        const { label, icon: MetricIcon } = weatherMetrics[metric];
        return (
          <SegmentedControlItem
            key={metric}
            value={metric}
            className="group h-10 gap-1.5 rounded-sm px-2 text-detail"
          >
            <MetricIcon weight="fill" className="size-5 max-[26rem]:hidden" aria-hidden="true" />
            {label}
          </SegmentedControlItem>
        );
      })}
    </SegmentedControl>
  );
}
