import { useId } from "react";
import { Card } from "@/components/card";
import { ToggleSwitch } from "@/components/toggle-switch";
import { useToday } from "@/lib/clock";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useRequested } from "@/lib/use-requested";
import { formatMoment } from "./dates";

interface AutomationCardProps {
  entityId: string;
  /** When it runs. */
  when: string | undefined;
}

export function AutomationCard({ entityId, when }: AutomationCardProps) {
  const automation = useEntity(entityId);
  const { available, on, turn } = useAutomationSwitch(entityId);
  const today = useToday();
  const nameId = useId();
  const lastRun = Date.parse(automation?.attributes.last_triggered ?? "");

  return (
    <Card>
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h3 id={nameId} className="text-row break-words">
            {automation?.attributes.friendly_name ?? entityId}
          </h3>
          {when !== undefined && <p className="text-detail">{when}</p>}
          {!Number.isNaN(lastRun) && (
            <p className="text-detail text-ink-muted">
              {t({
                en: `Last run ${formatMoment(lastRun, today)}`,
                it: `Ultima volta ${formatMoment(lastRun, today)}`,
              })}
            </p>
          )}
          {!available && (
            <p className="text-detail text-ink-muted">
              {t({ en: "Unavailable", it: "Non disponibile" })}
            </p>
          )}
        </div>
        <ToggleSwitch
          aria-labelledby={nameId}
          checked={on}
          disabled={!available}
          onCheckedChange={turn}
        />
      </div>
    </Card>
  );
}

function useAutomationSwitch(entityId: string) {
  const automation = useEntity(entityId);
  const callEntityService = useEntityService();
  const [on, turn] = useRequested(automation?.state === "on", (next) =>
    callEntityService("automation", next ? "turn_on" : "turn_off", entityId),
  );

  return { available: isAvailable(automation), on, turn };
}
