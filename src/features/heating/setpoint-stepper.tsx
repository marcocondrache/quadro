import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@ui-sdk/react/number-input";
import { formatLocale, t } from "@/lib/i18n";
import { useRequested } from "@/lib/use-requested";
import { numberAttribute, useClimateService } from "./climate";

const step = 0.5;
/** Long enough to tap a few times, short enough to feel immediate. */
const sendDelayMilliseconds = 800;

const format: Intl.NumberFormatOptions = {
  style: "unit",
  unit: "degree",
  unitDisplay: "narrow",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};

const caretClass =
  "flex h-11 w-9 shrink-0 items-center justify-center rounded-md border-0 bg-transparent p-0 text-ink-muted hover:bg-ink/5 hover:text-ink active:bg-ink/10 active:text-ink";

interface SetpointStepperProps {
  entityId: string;
  target: number;
  min: unknown;
  max: unknown;
  off: boolean;
}

export function SetpointStepper({ entityId, target, min, max, off }: SetpointStepperProps) {
  const callClimateService = useClimateService(entityId);
  const [shown, request] = useRequested(
    target,
    (temperature) => callClimateService("set_temperature", { temperature }),
    sendDelayMilliseconds,
  );

  return (
    <NumberInput
      value={shown}
      onValueChange={(value) => value !== null && request(value)}
      min={numberAttribute(min)}
      max={numberAttribute(max)}
      step={step}
      largeStep={step}
      smallStep={step}
      format={format}
      locale={formatLocale}
    >
      <NumberInputGroup className="flex items-center justify-center border-0 bg-transparent">
        <NumberInputDecrement
          aria-label={t({ en: "Lower the temperature", it: "Abbassa la temperatura" })}
          className={caretClass}
        >
          <CaretLeftIcon weight="bold" className="size-6" aria-hidden="true" />
        </NumberInputDecrement>
        <NumberInputControl
          aria-label={t({ en: "Set temperature", it: "Temperatura impostata" })}
          className={`h-14 w-[6.25rem] min-w-0 flex-none border-0 bg-transparent p-0 text-center text-4xl font-light tabular-nums focus-visible:outline-2 focus-visible:outline-ink-muted ${off ? "text-ink-muted" : "text-ink"}`}
        />
        <NumberInputIncrement
          aria-label={t({ en: "Raise the temperature", it: "Alza la temperatura" })}
          className={caretClass}
        >
          <CaretRightIcon weight="bold" className="size-6" aria-hidden="true" />
        </NumberInputIncrement>
      </NumberInputGroup>
    </NumberInput>
  );
}
