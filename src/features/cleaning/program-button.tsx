import { SlidersHorizontalIcon } from "@phosphor-icons/react";
import { Button } from "@ui-sdk/react/button";
import type { HassEntities } from "home-assistant-js-websocket";
import { lazy, Suspense, useState } from "react";
import { RowCaret } from "@/components/row";
import { isAvailable, useHassValue } from "@/lib/hass/hooks";
import { cleaningSettings, type RobotChoice } from "./cleaning-settings";

const ProgramSheet = lazy(() => import("./program-sheet"));

/** How the next cleaning goes, for example "Vacuum and mop · Routine". Opens what changes it. */
export function ProgramButton() {
  const [open, setOpen] = useState(false);
  const mode = useHassValue(({ states }) => firstKnown(states, cleaningSettings.modes));
  const program = useHassValue(({ states }) => optionLabel(states, cleaningSettings.program));

  if (mode === undefined) {
    return null;
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="mt-3 h-12 w-full justify-start gap-2.5 rounded-md border-0 bg-canvas/60 px-3 text-detail hover:bg-canvas"
      >
        <SlidersHorizontalIcon
          weight="fill"
          className="size-5 shrink-0 text-ink-muted"
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate text-left">
          {mode}
          {program && <span className="text-ink-muted"> · {program}</span>}
        </span>
        <RowCaret />
      </Button>
      {open && (
        <Suspense>
          <ProgramSheet onClosed={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}

function firstKnown(states: HassEntities, choices: RobotChoice[]): string | undefined {
  return choices.map((choice) => optionLabel(states, choice)).find((label) => label !== undefined);
}

function optionLabel(states: HassEntities, { entityId, options }: RobotChoice): string | undefined {
  const choice = states[entityId];
  return isAvailable(choice) ? (options[choice.state] ?? choice.state) : undefined;
}
