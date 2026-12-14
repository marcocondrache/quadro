import { useState } from "react";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { wait } from "@/lib/wait";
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
  press: () => Promise<void>;
}

export function useGate(name: GateName): Gate {
  const entityId = controlsSettings.gates[name];
  const available = isAvailable(useEntity(entityId));
  const callEntityService = useEntityService();
  const [command, setCommand] = useState<GateCommand>("ready");

  const press = async () => {
    setCommand("sending");
    const done = await callEntityService("button", "press", entityId);
    setCommand(done ? "sent" : "failed");
    await wait(outcomeMilliseconds);
    setCommand("ready");
  };

  return { command, available, press };
}
