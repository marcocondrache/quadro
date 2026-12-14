import {
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SpeakerSimpleHighIcon,
  SpeakerSimpleSlashIcon,
} from "@phosphor-icons/react";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import { useState } from "react";
import { IconButton } from "@/components/icon-button";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { wait } from "@/lib/wait";
import {
  MediaFeature,
  useEntityState,
  useMediaService,
  useNumberAttribute,
  useSupports,
} from "./media-entity";

interface PlayPauseButtonProps {
  entityId: string;
  /** The size of the icon, as a class. */
  iconClassName?: string;
  className?: string;
}

/** Pause while it plays and play while it's paused, if the player allows it. */
export function PlayPauseButton({
  entityId,
  iconClassName = "size-6",
  className,
}: PlayPauseButtonProps) {
  const state = useEntityState(entityId);
  const canPause = useSupports(entityId, MediaFeature.pause);
  const canPlay = useSupports(entityId, MediaFeature.play);
  const callService = useMediaService();

  const playing = state === "playing" || state === "buffering";
  if (playing ? !canPause : !canPlay) {
    return null;
  }

  const Icon = playing ? PauseIcon : PlayIcon;
  return (
    <IconButton
      aria-label={playing ? t({ en: "Pause", it: "Pausa" }) : t({ en: "Play", it: "Riproduci" })}
      onClick={() =>
        void callService("media_player", playing ? "media_pause" : "media_play", entityId)
      }
      className={className}
    >
      <Icon weight="fill" className={iconClassName} aria-hidden="true" />
    </IconButton>
  );
}

/** Previous, play or pause, and next: only the buttons the player supports. */
export function TransportControls({ entityId }: { entityId: string }) {
  const canGoBack = useSupports(entityId, MediaFeature.previousTrack);
  const canGoOn = useSupports(entityId, MediaFeature.nextTrack);
  const callService = useMediaService();

  return (
    <div className="flex items-center justify-center gap-8">
      {canGoBack && (
        <IconButton
          aria-label={t({ en: "Previous", it: "Precedente" })}
          onClick={() => void callService("media_player", "media_previous_track", entityId)}
          className="size-14 text-ink-muted hover:text-ink"
        >
          <SkipBackIcon weight="fill" className="size-7" aria-hidden="true" />
        </IconButton>
      )}
      <PlayPauseButton entityId={entityId} iconClassName="size-10" className="size-16" />
      {canGoOn && (
        <IconButton
          aria-label={t({ en: "Next", it: "Successivo" })}
          onClick={() => void callService("media_player", "media_next_track", entityId)}
          className="size-14 text-ink-muted hover:text-ink"
        >
          <SkipForwardIcon weight="fill" className="size-7" aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
}

/** Players report the new volume a little after the service ends. */
const reportMilliseconds = 1500;

/** The volume slider with the mute button on its left. Renders nothing without a volume to set. */
export function VolumeControl({ entityId }: { entityId: string }) {
  const level = useNumberAttribute(entityId, "volume_level");
  const muted = useHassValue(({ states }) => states[entityId]?.attributes.is_volume_muted === true);
  const canSet = useSupports(entityId, MediaFeature.volumeSet);
  const canMute = useSupports(entityId, MediaFeature.volumeMute);
  const callService = useMediaService();
  /** What the slider was moved to, shown until the player reports it. */
  const [moved, setMoved] = useState<number>();

  if (!canSet || level === undefined) {
    return null;
  }

  const commit = async (percent: number) => {
    setMoved(percent);
    const sent = await callService("media_player", "volume_set", entityId, {
      volume_level: percent / 100,
    });
    if (sent) {
      await wait(reportMilliseconds);
    }
    setMoved((latest) => (latest === percent ? undefined : latest));
  };

  const MuteIcon = muted ? SpeakerSimpleSlashIcon : SpeakerSimpleHighIcon;
  return (
    <div className="flex items-center gap-3">
      {canMute ? (
        <IconButton
          aria-label={
            muted ? t({ en: "Unmute", it: "Riattiva l'audio" }) : t({ en: "Mute", it: "Silenzia" })
          }
          aria-pressed={muted}
          onClick={() =>
            void callService("media_player", "volume_mute", entityId, { is_volume_muted: !muted })
          }
          className="-ml-2.5 shrink-0 text-ink-muted hover:text-ink"
        >
          <MuteIcon weight="fill" className="size-6" aria-hidden="true" />
        </IconButton>
      ) : (
        <MuteIcon weight="fill" className="size-6 shrink-0 text-ink-muted" aria-hidden="true" />
      )}
      <Slider
        value={moved ?? Math.round(level * 100)}
        min={0}
        max={100}
        step={1}
        format={(value) => `${value}%`}
        onValueChange={(value) => setMoved(typeof value === "number" ? value : value[0])}
        onValueCommit={(value) => void commit(typeof value === "number" ? value : (value[0] ?? 0))}
        className="min-w-0 flex-1"
      >
        <SliderControl className="flex h-11 items-center">
          <SliderTrack className="h-1 w-full rounded-full bg-elevated">
            <SliderIndicator className="h-full rounded-full bg-ink" />
            <SliderThumb
              aria-label="Volume"
              className="size-5 rounded-full bg-ink shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink-muted"
            />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </div>
  );
}
