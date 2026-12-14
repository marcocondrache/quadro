import { useSyncExternalStore } from "react";

/** Tailwind's `md`, where the menu moves to the side column. */
const wideQuery = "(width >= 48rem)";

function subscribe(onChange: () => void) {
  const query = matchMedia(wideQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Whether the screen is as wide as Tailwind's `md`. For content whose hooks fetch
 * or subscribe: hiding it with CSS alone would still run them.
 */
export function useWideScreen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(wideQuery).matches,
    () => false,
  );
}
