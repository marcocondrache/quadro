import { lazy, Suspense, useState, type ReactNode } from "react";
import { t } from "@/lib/i18n";
import type { Gate, GateName } from "./gates";

const ConfirmDialog = lazy(() => import("@/components/confirm-dialog"));

const texts = {
  pedestrian: {
    question: t({ en: "Open the pedestrian gate?", it: "Aprire il cancelletto?" }),
    description: t({
      en: "Whoever is outside will be able to come in.",
      it: "Chi è fuori potrà entrare.",
    }),
    action: t({ en: "Open", it: "Apri" }),
  },
  driveway: {
    question: t({ en: "Operate the driveway gate?", it: "Azionare il cancello?" }),
    description: t({
      en: "It moves as soon as you confirm: check that the way is clear.",
      it: "Si muove appena confermi: controlla che il passaggio sia libero.",
    }),
    action: t({ en: "Operate", it: "Aziona" }),
  },
};

interface GateDialogProps {
  name: GateName;
  gate: Gate;
  /** Renders the button that asks the question. */
  children: (ask: () => void) => ReactNode;
}

/** Asks first, because a touch by mistake would open the house to the street. */
export function GateDialog({ name, gate, children }: GateDialogProps) {
  const [asking, setAsking] = useState(false);

  return (
    <>
      {children(() => setAsking(true))}
      {asking && (
        <Suspense>
          <ConfirmDialog
            {...texts[name]}
            onConfirm={() => void gate.press()}
            onClosed={() => setAsking(false)}
          />
        </Suspense>
      )}
    </>
  );
}
