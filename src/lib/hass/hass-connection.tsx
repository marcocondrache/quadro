"use client";

import { type ReactNode, useEffect, useState } from "react";
import { HassProvider } from "./context";
import { connectDirect } from "./direct";
import type { HassStore } from "./store";

let connecting: Promise<HassStore> | undefined;

/** Strict mode mounts the app twice in development: both share one connection. */
function connect(): Promise<HassStore> {
  const hassUrl = process.env.NEXT_PUBLIC_HASS_URL;
  const token = process.env.NEXT_PUBLIC_HASS_TOKEN;
  if (!hassUrl || !token) {
    return Promise.reject(
      new Error(
        "Set NEXT_PUBLIC_HASS_URL and NEXT_PUBLIC_HASS_TOKEN in .env.development.local (see .env.example)",
      ),
    );
  }

  connecting ??= connectDirect(hassUrl, token);
  return connecting;
}

/**
 * Renders its children once Home Assistant is connected. The connection only
 * exists in the browser, so the exported pages hold none of the app.
 */
export function HassConnection({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<HassStore>();
  const [error, setError] = useState<unknown>();

  useEffect(() => {
    connect().then(setStore, setError);
  }, []);

  if (error !== undefined) {
    throw error;
  }
  return store && <HassProvider value={store}>{children}</HassProvider>;
}
