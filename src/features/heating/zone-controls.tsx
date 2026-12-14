import { lazy, Suspense } from "react";
import { formatDegrees, joinDetails } from "@/lib/format";
import { isAvailable, useEntity } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { numberAttribute, stringListAttribute } from "./climate";
import { useOutsideTemperature } from "./heat-pump";
import { PowerButton } from "./power-button";
import { SetpointStepper } from "./setpoint-stepper";

// The menu is a popup, so it loads only for zones that have presets.
const PresetMenu = lazy(() => import("./preset-menu"));

/** The temperatures of a zone and what can be changed about it. */
export function ZoneControls({ entityId }: { entityId: string }) {
  const zone = useEntity(entityId);
  const outside = useOutsideTemperature();
  const available = isAvailable(zone);
  const attributes = available ? zone.attributes : {};
  const current = numberAttribute(attributes.current_temperature);
  const target = numberAttribute(attributes.temperature);
  const modes = stringListAttribute(attributes.hvac_modes);
  const presets = stringListAttribute(attributes.preset_modes);
  const off = zone?.state === "off";

  return (
    <>
      <p className="min-h-[1lh] text-center text-detail text-ink-muted">
        {joinDetails(
          current === undefined
            ? undefined
            : t({
                en: `Inside ${formatDegrees(current)}`,
                it: `Interno ${formatDegrees(current)}`,
              }),
          outside === undefined
            ? undefined
            : t({
                en: `Outside ${formatDegrees(outside)}`,
                it: `Esterno ${formatDegrees(outside)}`,
              }),
        )}
      </p>
      {/* The sides have the same width, so the setpoint stays in the middle without them. */}
      <div className="-mx-3 mt-3 grid min-h-16 grid-cols-[3.5rem_1fr_3.5rem] items-center">
        <div>
          {modes.includes("heat") && modes.includes("off") && (
            <PowerButton entityId={entityId} on={!off} />
          )}
        </div>
        <div className="min-w-0 text-center">
          {target !== undefined && (
            <SetpointStepper
              entityId={entityId}
              target={target}
              min={attributes.min_temp}
              max={attributes.max_temp}
              off={off}
            />
          )}
          {!available && (
            <p className="text-detail text-ink-muted">
              {t({ en: "Unavailable", it: "Non disponibile" })}
            </p>
          )}
        </div>
        <div>
          {presets.length > 0 && (
            <Suspense>
              <PresetMenu
                entityId={entityId}
                presets={presets}
                current={
                  typeof attributes.preset_mode === "string" ? attributes.preset_mode : undefined
                }
              />
            </Suspense>
          )}
        </div>
      </div>
    </>
  );
}
