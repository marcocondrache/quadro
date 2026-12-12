import { lazy, Suspense, useState, type ReactNode } from "react";
import type { Gate, GateName } from "./gates";

const ConfirmDialog = lazy(() => import("@/components/confirm-dialog"));

const texts = {
  pedestrian: {
    question: "Aprire il cancelletto?",
    description: "Chi è fuori potrà entrare.",
    action: "Apri",
  },
  driveway: {
    question: "Azionare il cancello?",
    description: "Si muove appena confermi: controlla che il passaggio sia libero.",
    action: "Aziona",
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
