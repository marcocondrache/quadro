"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

const offsets = new Map<string, number>();
let returning = false;

/**
 * For `onNavigate` on a link back, given `scroll={false}`: the page above opens
 * where it was left, as in an app, rather than at the top.
 */
export function returnToOffset() {
  returning = true;
}

/** Remembers how far each page was scrolled, for `returnToOffset`. */
export function ScrollMemory() {
  const pathname = usePathname();

  // Before paint, so the page that slides in is already scrolled into place.
  useLayoutEffect(() => {
    if (returning) {
      returning = false;
      window.scrollTo(0, offsets.get(pathname) ?? 0);
    }

    const remember = () => offsets.set(pathname, window.scrollY);
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [pathname]);

  return null;
}
