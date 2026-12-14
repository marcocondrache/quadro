import { PowerIcon } from "@phosphor-icons/react";
import { Button } from "@ui-sdk/react/button";
import { useRequested } from "@/lib/use-requested";
import { useClimateService } from "./climate";
import { panelButtonClass } from "./panel-button";

/** Switches a zone between heating and off. */
export function PowerButton({ entityId, on }: { entityId: string; on: boolean }) {
  const callClimateService = useClimateService(entityId);
  const [shown, request] = useRequested(on, (next) =>
    callClimateService("set_hvac_mode", { hvac_mode: next ? "heat" : "off" }),
  );
  const label = shown ? "Acceso" : "Spento";

  return (
    <Button
      aria-label={`${label}: ${shown ? "spegni" : "accendi"}`}
      onClick={() => request(!shown)}
      className={`${panelButtonClass} ${shown ? "text-ink" : "text-ink-muted"}`}
    >
      <PowerIcon weight="bold" className="size-7" aria-hidden="true" />
      {label}
    </Button>
  );
}
