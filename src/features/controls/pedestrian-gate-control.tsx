import { LockIcon, LockOpenIcon } from "@phosphor-icons/react";
import { t } from "@/lib/i18n";
import { ControlButton } from "@/components/control-bar";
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
          label={t({ en: "Pedestrian gate", it: "Cancelletto" })}
          detail={commandLabels[gate.command] ?? t({ en: "Open", it: "Apri" })}
          active={sent}
          disabled={!gate.available}
          onClick={ask}
        />
      )}
    </GateDialog>
  );
}
