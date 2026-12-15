import { useMutation } from "@tanstack/react-query";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { controlsSettings } from "./controls-settings";

export type GateName = keyof typeof controlsSettings.gates;

/** No sensor says whether a gate is open, so it only follows the command. */
export type GateCommand = "ready" | "sending" | "sent" | "failed";

export const commandLabels: Record<GateCommand, string | undefined> = {
  ready: undefined,
  sending: t({ en: "Sending…", it: "Invio…" }),
  sent: t({ en: "Sent", it: "Inviato" }),
  failed: t({ en: "Error", it: "Errore" }),
};

const outcomeMilliseconds = 4000;

export interface Gate {
  command: GateCommand;
  available: boolean;
  press: () => void;
}

const commandOf = {
  idle: "ready",
  pending: "sending",
  success: "sent",
  error: "failed",
} as const;

export function useGate(name: GateName): Gate {
  const entityId = controlsSettings.gates[name];
  const available = isAvailable(useEntity(entityId));
  const callEntityService = useEntityService();
  const { mutate, status, reset } = useMutation({
    mutationFn: async () => {
      if (!(await callEntityService("button", "press", entityId))) {
        throw new Error(`Could not press ${entityId}`);
      }
    },
  });
  const press = () =>
    mutate(undefined, { onSettled: () => setTimeout(reset, outcomeMilliseconds) });

  return { command: commandOf[status], available, press };
}
