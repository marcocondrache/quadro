import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { lazy, Suspense, useState } from "react";
import { Bar } from "@/components/bar";
import { IconButton } from "@/components/icon-button";
import { Section } from "@/components/section";
import { formatWhole } from "@/lib/format";
import { useEntityService, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings, type Consumable } from "./cleaning-settings";
import { formatPercent, readNumber } from "./robot";
import { isDue } from "./station-detail";

const ConfirmDialog = lazy(() => import("@/components/confirm-dialog"));

const { consumables } = cleaningSettings;

/** The life left of the parts that wear out or get dirty. */
export function Maintenance() {
  const [reset, setReset] = useState<Consumable>();
  const known = useHassValue(({ states }) =>
    consumables.some(({ entityId }) => readNumber(states, entityId) !== undefined),
  );

  if (!known) {
    return null;
  }

  return (
    <Section title={t({ en: "Parts", it: "Ricambi" })}>
      <ul className="mt-1">
        {consumables.map((consumable) => (
          <ConsumableRow
            key={consumable.entityId}
            consumable={consumable}
            onReset={() => setReset(consumable)}
          />
        ))}
      </ul>
      {reset && <ResetDialog consumable={reset} onClosed={() => setReset(undefined)} />}
    </Section>
  );
}

interface ConsumableRowProps {
  consumable: Consumable;
  onReset: () => void;
}

function ConsumableRow({ consumable, onReset }: ConsumableRowProps) {
  const { label, entityId, hoursLeft = "", reset, washable } = consumable;
  const left = useHassValue(({ states }) => readNumber(states, entityId));
  const hours = useHassValue(({ states }) => readNumber(states, hoursLeft));

  if (left === undefined) {
    return null;
  }

  const due = isDue(left);
  const detail = due
    ? washable
      ? t({ en: "Time to clean", it: "Da pulire" })
      : t({ en: "Time to replace", it: "Da sostituire" })
    : hours === undefined
      ? undefined
      : hoursLabel(hours);

  return (
    <li className="flex items-center gap-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-4 text-row">
          <h3>{label}</h3>
          <span className={`tabular-nums ${due ? "text-danger" : ""}`}>{formatPercent(left)}</span>
        </div>
        <Bar
          aria-hidden
          value={left}
          max={100}
          tone={due ? "danger" : "ink"}
          className="mt-2 h-1 rounded-full bg-elevated"
        />
        {detail && (
          <p className={`mt-1.5 text-detail ${due ? "text-danger" : "text-ink-muted"}`}>{detail}</p>
        )}
      </div>
      {reset && (
        <IconButton
          onClick={onReset}
          aria-label={t({ en: `Reset: ${label}`, it: `Azzera: ${label}` })}
          className="-mr-2.5 text-ink-muted hover:text-ink"
        >
          <ArrowCounterClockwiseIcon weight="bold" className="size-5" aria-hidden="true" />
        </IconButton>
      )}
    </li>
  );
}

function hoursLabel(hours: number): string {
  return t({
    en: `${formatWhole(hours)} h of cleaning left`,
    it: `Ancora ${formatWhole(hours)} h di pulizia`,
  });
}

interface ResetDialogProps {
  consumable: Consumable;
  onClosed: () => void;
}

/** Asks first, because nothing brings the count back. */
function ResetDialog({ consumable, onClosed }: ResetDialogProps) {
  const callEntityService = useEntityService();
  const { label, reset, washable } = consumable;

  return (
    <Suspense>
      <ConfirmDialog
        question={t({ en: `${label}: start again?`, it: `${label}: ricominciare?` })}
        description={
          washable
            ? t({
                en: "Once cleaned, the count goes back to 100%.",
                it: "Dopo la pulizia il conteggio torna al 100%.",
              })
            : t({
                en: "Once replaced, the count goes back to 100%.",
                it: "Dopo la sostituzione il conteggio torna al 100%.",
              })
        }
        action={t({ en: "Reset", it: "Azzera" })}
        onConfirm={() => {
          if (reset) {
            void callEntityService("button", "press", reset);
          }
        }}
        onClosed={onClosed}
      />
    </Suspense>
  );
}
