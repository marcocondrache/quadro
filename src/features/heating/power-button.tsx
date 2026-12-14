import { PowerIcon } from "@phosphor-icons/react";
import { Button } from "@ui-sdk/react/button";
import { t } from "@/lib/i18n";
import { useRequested } from "@/lib/use-requested";
import { useClimateService } from "./climate";
import { panelButtonClass } from "./panel-button";

/** Switches a zone between heating and off. */
export function PowerButton({ entityId, on }: { entityId: string; on: boolean }) {
  const callClimateService = useClimateService(entityId);
  const [shown, request] = useRequested(on, (next) =>
    callClimateService("set_hvac_mode", { hvac_mode: next ? "heat" : "off" }),
  );
  const label = shown ? t({ en: "On", it: "Acceso" }) : t({ en: "Off", it: "Spento" });
  const toggle = shown ? t({ en: "turn off", it: "spegni" }) : t({ en: "turn on", it: "accendi" });

  return (
    <Button
      aria-label={`${label}: ${toggle}`}
      onClick={() => request(!shown)}
      className={`${panelButtonClass} ${shown ? "text-ink" : "text-ink-muted"}`}
    >
      <PowerIcon weight="bold" className="size-7" aria-hidden="true" />
      {label}
    </Button>
  );
}
