import { clamp } from "@ui-sdk/core/number";
import { useEffect, useState } from "react";
import { Bar } from "@/components/bar";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useNumberAttribute, useStringAttribute } from "./media-entity";
import { formatDuration } from "./media-format";

/** The current time, every second while `ticking`. */
function useNow(ticking: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!ticking) {
      return;
    }
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [ticking]);

  return now;
}

/**
 * Home Assistant sends the position only now and then, with the moment it was
 * true, so the position in between is worked out here. Only the component that
 * calls this re-renders every second.
 */
function usePlayback(entityId: string): { elapsed: number; duration: number } | undefined {
  const playing = useHassValue(({ states }) => states[entityId]?.state === "playing");
  const duration = useNumberAttribute(entityId, "media_duration");
  const position = useNumberAttribute(entityId, "media_position");
  const updatedAt = useStringAttribute(entityId, "media_position_updated_at");
  const known = duration !== undefined && duration > 0 && position !== undefined;
  const now = useNow(playing && known);

  if (!known) {
    return undefined;
  }
  const since = playing && updatedAt ? Math.max(0, (now - Date.parse(updatedAt)) / 1000) : 0;
  return { elapsed: clamp(position + (Number.isNaN(since) ? 0 : since), 0, duration), duration };
}

/** The bar of the panel, with the time gone on the left and the time left on the right. */
export function MediaProgress({ entityId }: { entityId: string }) {
  const playback = usePlayback(entityId);
  if (!playback) {
    return null;
  }
  const { elapsed, duration } = playback;

  return (
    <div>
      <Bar
        aria-hidden
        value={elapsed}
        max={duration}
        tone="ink"
        className="h-1 rounded-full bg-elevated"
      />
      <div className="mt-2 flex justify-between text-label text-ink-muted tabular-nums">
        <span>
          <span className="sr-only">{t({ en: "Elapsed ", it: "Trascorso " })}</span>
          {formatDuration(elapsed)}
        </span>
        <span>
          <span className="sr-only">{t({ en: "Remaining ", it: "Rimanente " })}</span>-
          {formatDuration(duration - elapsed)}
        </span>
      </div>
    </div>
  );
}

/** The 2 px line along the bottom edge of a card. */
export function MediaProgressLine({ entityId }: { entityId: string }) {
  const playback = usePlayback(entityId);
  if (!playback) {
    return null;
  }

  return (
    <Bar
      aria-hidden
      value={playback.elapsed}
      max={playback.duration}
      tone="ink"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-elevated"
    />
  );
}
