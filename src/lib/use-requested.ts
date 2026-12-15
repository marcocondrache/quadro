import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { wait } from "./wait";

/** Entities report their new state a little after the service ends. */
const reportMilliseconds = 2000;

/**
 * Shows what was just asked until the entity reports it. With `delay`, requests that
 * follow each other closely are sent as one, with the last value. Leaving the page
 * doesn't drop what was asked.
 */
export function useRequested<T>(
  reported: T,
  send: (value: T) => Promise<boolean>,
  delay = 0,
): [T, (value: T) => void] {
  const requests = useRef(0);
  const { mutate, isPending, variables } = useMutation({
    mutationFn: async (value: T) => {
      const request = ++requests.current;
      await wait(delay);
      const replaced = request !== requests.current;
      if (!replaced && (await send(value))) {
        await wait(reportMilliseconds);
      }
    },
  });

  return [isPending ? variables : reported, (value) => mutate(value)];
}
