import { LockIcon, LockOpenIcon } from "@phosphor-icons/react";
import { ControlButton } from "./control-bar";
import { GateDialog } from "./gate-dialog";
import { commandLabels, useGate } from "./gates";

export function PedestrianGateControl() {
  const gate = useGate("pedestrian");
  const sent = gate.command === "sent";

  return (
    <GateDialog name="pedestrian" gate={gate}>
      {(ask) => (
        <ControlButton
          icon={sent ? LockOpenIcon : LockIcon}
          label="Cancelletto"
          detail={commandLabels[gate.command] ?? "Apri"}
          active={sent}
          disabled={!gate.available}
          onClick={ask}
        />
      )}
    </GateDialog>
  );
}
