import { useRef, useState } from "react";
import { wait } from "./wait";

/** Entities report their new state a little after the service ends. */
const reportMilliseconds = 2000;

/**
 * Shows what was just asked until the entity reports it. With `delay`, requests that
 * follow each other closely are sent as one, with the last value.
 */
export function useRequested<T>(
  reported: T,
  send: (value: T) => Promise<boolean>,
  delay = 0,
): [T, (value: T) => void] {
  const [requested, setRequested] = useState<{ value: T }>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef<{ value: T }>(undefined);

  const request = (value: T) => {
    const asked = { value };
    latest.current = asked;
    setRequested(asked);

    const deliver = async () => {
      if (await send(value)) {
        await wait(reportMilliseconds);
      }
      if (latest.current === asked) {
        setRequested(undefined);
      }
    };

    // Left running on unmount: leaving the page must not drop what was asked.
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void deliver(), delay);
  };

  return [requested ? requested.value : reported, request];
}
