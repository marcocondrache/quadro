import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import type { ComponentProps } from "react";

interface ToggleSwitchProps extends Omit<ComponentProps<typeof Switch>, "children" | "className"> {
  className?: string;
}

/** The 51 by 31 switch of the Tesla app, blue while on. */
export function ToggleSwitch({ className = "", ...props }: ToggleSwitchProps) {
  return (
    <Switch
      {...props}
      className={`h-[1.9375rem] w-[3.1875rem] shrink-0 border-0 bg-elevated p-0.5 transition-colors data-checked:bg-accent motion-reduce:transition-none ${className}`}
    >
      <SwitchThumb className="size-[1.6875rem] bg-ink shadow-sm transition-transform data-checked:ms-0 data-checked:translate-x-5 motion-reduce:transition-none" />
    </Switch>
  );
}
