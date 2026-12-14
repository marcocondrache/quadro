import type { Connection } from "home-assistant-js-websocket";
import { useEffect, useState } from "react";
import { useConnection } from "@/lib/hass/hooks";

/**
 * Asks Home Assistant once when the caller mounts. Undefined until it answers, and
 * when it refuses, as it may to a user who is not an administrator.
 * `request` must keep its identity between renders.
 */
export function useRequest<T>(request: (connection: Connection) => Promise<T>): T | undefined {
  const connection = useConnection();
  const [answer, setAnswer] = useState<T>();

  useEffect(() => {
    let wanted = true;
    request(connection).then(
      (value) => {
        if (wanted) {
          setAnswer(() => value);
        }
      },
      (error: unknown) => console.error("Home Assistant refused a request", error),
    );
    return () => {
      wanted = false;
    };
  }, [connection, request]);

  return answer;
}
