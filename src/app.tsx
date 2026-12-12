import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { HassProvider } from "@/lib/hass/context";
import type { HassStore } from "@/lib/hass/store";
import type { AppRouter } from "./router";

export function App({ store, router }: { store: HassStore; router: AppRouter }) {
  return (
    <StrictMode>
      <HassProvider value={store}>
        <RouterProvider router={router} />
      </HassProvider>
    </StrictMode>
  );
}
