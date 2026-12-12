import { createContext, useContext } from "react";
import type { HassStore } from "./store";

const HassContext = createContext<HassStore | null>(null);

export const HassProvider = HassContext.Provider;

/** Components read the store through `hooks.ts`, not directly. */
export function useHassStore(): HassStore {
  const store = useContext(HassContext);
  if (!store) {
    throw new Error("useHassStore must be used inside <HassProvider>");
  }
  return store;
}
