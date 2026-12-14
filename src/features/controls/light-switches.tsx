import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { useState } from "react";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { wait } from "@/lib/wait";
import { controlsSettings } from "./controls-settings";

export function LightSwitches() {
  return (
    <section className="mt-8 md:max-w-4xl">
      <h2 className="text-title">Luci</h2>
      <ul className="mt-3">
        {controlsSettings.lights.map((light) => (
          <li key={light.entityId}>
            <LightSwitch {...light} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function LightSwitch({ label, entityId }: { label: string; entityId: string }) {
  const { available, on, turn } = useLight(entityId);

  return (
    <label className="-mx-3 flex min-h-16 items-center gap-4 rounded-xl px-3 py-3 text-row has-enabled:cursor-pointer has-enabled:hover:bg-raised/60">
      <span className="min-w-0 flex-1">
        <span className={`block ${available ? "" : "text-ink/60"}`}>{label}</span>
        {!available && <span className="block text-detail text-ink/60">Non disponibile</span>}
      </span>
      <Switch
        checked={on}
        disabled={!available}
        onCheckedChange={(next) => void turn(next)}
        className="h-[1.9375rem] w-[3.1875rem] border-0 bg-elevated p-0.5 transition-colors data-checked:bg-accent motion-reduce:transition-none"
      >
        <SwitchThumb className="size-[1.6875rem] bg-ink shadow-sm transition-transform data-checked:ms-0 data-checked:translate-x-5 motion-reduce:transition-none" />
      </Switch>
    </label>
  );
}

/** Lights report their new state a little after the service ends. */
const reportMilliseconds = 2000;

function useLight(entityId: string) {
  const light = useEntity(entityId);
  const callEntityService = useEntityService();
  /** What was just asked, shown until the light reports its state. */
  const [requested, setRequested] = useState<boolean>();

  const turn = async (on: boolean) => {
    setRequested(on);
    if (await callEntityService("light", on ? "turn_on" : "turn_off", entityId)) {
      await wait(reportMilliseconds);
    }
    setRequested((latest) => (latest === on ? undefined : latest));
  };

  return { available: isAvailable(light), on: requested ?? light?.state === "on", turn };
}
