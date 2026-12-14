import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import type { ComponentProps } from "react";
import { tapHaptic } from "@/lib/haptics";

interface ToggleSwitchProps extends Omit<ComponentProps<typeof Switch>, "children" | "className"> {
  className?: string;
}

/**
 * The 51 by 31 switch of the Tesla app, blue while on. Its thumb stretches
 * while pressed, here or on a `group/toggle` around it, as a row is.
 */
export function ToggleSwitch({ className = "", onCheckedChange, ...props }: ToggleSwitchProps) {
  return (
    <Switch
      {...props}
      onCheckedChange={(checked, details) => {
        if (details.reason === "press") {
          tapHaptic();
        }
        onCheckedChange?.(checked, details);
      }}
      className={`group/toggle h-[1.9375rem] w-[3.1875rem] shrink-0 border-0 bg-elevated p-0.5 transition-colors data-checked:bg-accent motion-reduce:transition-none ${className}`}
    >
      <SwitchThumb className="size-[1.6875rem] bg-ink shadow-sm transition-[translate,width] data-checked:ms-0 data-checked:translate-x-5 not-data-disabled:group-active/toggle:w-[2.125rem] not-data-disabled:group-active/toggle:data-checked:translate-x-[0.8125rem] motion-reduce:transition-none" />
    </Switch>
  );
}
