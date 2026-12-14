"use client";

import { useEffect } from "react";

// A new release registers a new worker, which keeps the pages of its own.
const workerUrl = `/sw.js?release=${process.env.NEXT_PUBLIC_VERSION ?? ""}`;

/**
 * Registers `public/sw.js`, which keeps the app on the device. An app opened
 * from the home screen can stay open for days: it looks for a new release each
 * time it comes back to the front, and moves to it the next time it leaves.
 */
export function ServiceWorker() {
  useEffect(() => {
    // `next dev` rebuilds the pages on every change, which a cache would hide.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      return;
    }

    let registration: ServiceWorkerRegistration | undefined;
    navigator.serviceWorker.register(workerUrl, { updateViaCache: "none" }).then(
      (registered) => {
        registration = registered;
      },
      (error: unknown) => console.error("Could not register the service worker", error),
    );

    // The first worker takes over a page that had none: that is no new release.
    const hadWorker = navigator.serviceWorker.controller !== null;
    let releaseWaiting = false;
    const noteRelease = () => {
      releaseWaiting = hadWorker;
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void registration?.update().catch(() => undefined);
      } else if (releaseWaiting) {
        location.reload();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    navigator.serviceWorker.addEventListener("controllerchange", noteRelease);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      navigator.serviceWorker.removeEventListener("controllerchange", noteRelease);
    };
  }, []);

  return null;
}
