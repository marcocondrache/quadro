import { useEffect, useRef } from "react";

/**
 * Runs the CSS animation of an element `rate` times as fast, from where it
 * is: with a new duration it would jump.
 */
export function usePlaybackRate<T extends Element>(rate: number) {
  const ref = useRef<T>(null);

  useEffect(() => {
    for (const animation of ref.current?.getAnimations() ?? []) {
      animation.updatePlaybackRate(rate);
    }
  }, [rate]);

  return ref;
}
