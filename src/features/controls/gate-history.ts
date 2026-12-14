import type { Connection } from "home-assistant-js-websocket";
import { useEffect, useState } from "react";
import { useConnection } from "@/lib/hass/hooks";
import { controlsSettings } from "./controls-settings";
import type { GateName } from "./gates";

export interface GatePress {
  gate: GateName;
  time: number;
  /** Who asked, when Home Assistant says it. */
  userName: string | undefined;
}

export const historyDays = 7;

interface LogbookEntry {
  /** In seconds. */
  when: number;
  entity_id?: string;
  /** For a button, when it was last pressed. */
  state?: string;
  context_user_id?: string;
}

interface User {
  id: string;
  name?: string | null;
}

const gates = Object.entries(controlsSettings.gates) as [GateName, string][];

/**
 * The state of a button changes to the time of the press. A button that comes
 * back after being unavailable shows an older time again: that is not a press.
 */
function isPress({ when, state }: LogbookEntry): boolean {
  return Math.abs(Date.parse(state ?? "") - when * 1000) < 10_000;
}

/** Only administrators may list the users. */
async function fetchUserNames(connection: Connection): Promise<Map<string, string>> {
  try {
    const users = await connection.sendMessagePromise<User[]>({ type: "config/auth/list" });
    return new Map(users.flatMap(({ id, name }) => (name ? [[id, name]] : [])));
  } catch {
    return new Map();
  }
}

/** The presses of the gate buttons over the last days, the newest first. */
async function fetchPresses(connection: Connection): Promise<GatePress[]> {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 - historyDays);
  const [entries, userNames] = await Promise.all([
    connection.sendMessagePromise<LogbookEntry[]>({
      type: "logbook/get_events",
      start_time: start.toISOString(),
      end_time: now.toISOString(),
      entity_ids: gates.map(([, entityId]) => entityId),
    }),
    fetchUserNames(connection),
  ]);

  return entries
    .filter(isPress)
    .flatMap(({ when, entity_id, context_user_id }) => {
      const gate = gates.find(([, entityId]) => entityId === entity_id)?.[0];
      const userName = userNames.get(context_user_id ?? "");
      return gate ? [{ gate, time: when * 1000, userName }] : [];
    })
    .sort((first, second) => second.time - first.time);
}

/** Read once per visit. Undefined until Home Assistant answers. */
export function useGateHistory(): GatePress[] | "failed" | undefined {
  const connection = useConnection();
  const [history, setHistory] = useState<GatePress[] | "failed">();

  useEffect(() => {
    let stale = false;
    fetchPresses(connection).then(
      (presses) => {
        if (!stale) {
          setHistory(presses);
        }
      },
      (error: unknown) => {
        console.error("Could not read the logbook", error);
        if (!stale) {
          setHistory("failed");
        }
      },
    );
    return () => {
      stale = true;
    };
  }, [connection]);

  return history;
}
