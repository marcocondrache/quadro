import { lazy, Suspense, useState } from "react";
import { ReadingRow, Row } from "@/components/row";
import { Section } from "@/components/section";
import { formatWhole } from "@/lib/format";
import { useEntityService, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings, type Consumable } from "./cleaning-settings";
import { formatPercent, readNumber } from "./robot";

const ConfirmDialog = lazy(() => import("@/components/confirm-dialog"));

const { consumables } = cleaningSettings;

/** From here on a part wants attention. */
const lowPercent = 10;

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
    <Section title={t({ en: "Maintenance", it: "Manutenzione" })}>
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

  const low = left <= lowPercent;
  const due = washable
    ? t({ en: "Time to clean", it: "Da pulire" })
    : t({ en: "Time to replace", it: "Da sostituire" });
  const detail = low ? due : hours === undefined ? undefined : hoursLabel(hours);
  const value = (
    <span className={`tabular-nums ${low ? "text-danger" : ""}`}>{formatPercent(left)}</span>
  );

  return (
    <li>
      {reset ? (
        <Row
          onClick={onReset}
          title={label}
          detail={detail}
          trailing={value}
          className="-mx-3 min-h-16 w-[calc(100%+1.5rem)] px-3 py-2"
        />
      ) : (
        <ReadingRow title={label} detail={detail} value={value} className="py-2" />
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
