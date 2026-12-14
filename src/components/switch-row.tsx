import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field";
import { ToggleSwitch } from "./toggle-switch";

interface SwitchRowProps {
  title: string;
  detail?: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/** A setting turned on and off from anywhere on its row. */
export function SwitchRow({ title, detail, checked, disabled, onCheckedChange }: SwitchRowProps) {
  return (
    <Field
      disabled={disabled}
      className="group/toggle relative -mx-3 min-h-16 flex-row items-center gap-4 rounded-xl px-3 py-3 transition-[background-color] duration-150 not-data-disabled:hover:bg-raised/60 not-data-disabled:active:bg-raised not-data-disabled:active:duration-0"
    >
      <div className="min-w-0 flex-1">
        <FieldLabel className="text-row text-ink after:absolute after:inset-0 after:rounded-xl not-data-disabled:after:cursor-pointer data-disabled:text-ink/60">
          {title}
        </FieldLabel>
        {detail && (
          <FieldDescription className="text-detail text-ink/60">{detail}</FieldDescription>
        )}
      </div>
      <ToggleSwitch checked={checked} onCheckedChange={onCheckedChange} />
    </Field>
  );
}
