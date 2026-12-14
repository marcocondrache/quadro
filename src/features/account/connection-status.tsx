"use client";

import { useConnected } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";

/** Says so while Home Assistant can't be reached, as the page then shows stale states and controls do nothing. */
export function ConnectionStatus() {
  const connected = useConnected();

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-10 flex justify-center"
    >
      {!connected && (
        // Fades in late: coming back from the background reconnects in a moment, without a word.
        <p className="rounded-full bg-elevated px-4 py-2 text-detail text-ink shadow-lg transition-opacity delay-2000 duration-200 starting:opacity-0">
          {t({
            en: "Reconnecting to Home Assistant…",
            it: "Mi ricollego a Home Assistant…",
          })}
        </p>
      )}
    </div>
  );
}
