import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { t } from "@/lib/i18n";
import type { EnergyNode } from "./energy-entities";
import { energyNodes } from "./energy-nodes";

const nodes: EnergyNode[] = ["solar", "home", "battery", "grid"];

interface EnergyNodePickerProps {
  value: EnergyNode;
  onChange: (node: EnergyNode) => void;
}

export function EnergyNodePicker({ value, onChange }: EnergyNodePickerProps) {
  return (
    <SegmentedControl
      aria-label={t({ en: "What to show", it: "Cosa mostrare" })}
      value={value}
      onValueChange={(node) => node && onChange(node)}
      className="flex w-full gap-0 border-2 border-line bg-transparent p-0 md:max-w-md"
    >
      <SegmentedControlIndicator className="rounded-sm border-0 bg-line transition-[left,width] duration-200 data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
      {nodes.map((node) => {
        const { label, icon: NodeIcon } = energyNodes[node];
        return (
          <SegmentedControlItem
            key={node}
            value={node}
            className="group h-10 gap-1.5 rounded-sm px-2 text-detail"
          >
            <NodeIcon weight="fill" className="size-5 max-[26rem]:hidden" aria-hidden="true" />
            {label}
          </SegmentedControlItem>
        );
      })}
    </SegmentedControl>
  );
}
