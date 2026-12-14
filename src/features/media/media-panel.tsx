import { Button } from "@ui-sdk/react/button";
import { lazy, Suspense, useState } from "react";
import { Card, CardAction, CardActions } from "@/components/card";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { MediaFeature, useMediaService, useSupports } from "./media-entity";
import { type MediaPlayer, useIsTv, useSpotifyId } from "./media-players";
import { MediaProgress } from "./media-progress";
import { TransportControls, VolumeControl } from "./playback-controls";

const MoveSheet = lazy(() => import("./move-sheet"));
const RemoteSheet = lazy(() => import("./remote-sheet"));

export const outlinedButtonClass =
  "h-14 w-full rounded-md border-2 border-line bg-transparent text-detail hover:bg-raised/60";

interface MediaPanelProps {
  player: MediaPlayer;
  /** The entity whose media the player shows. */
  entityId: string;
  /** Without media, the panel keeps only the volume. */
  hasMedia: boolean;
}

/** The raised panel under the picture, like the one under the car on Tesla's climate screen. */
export function MediaPanel({ player, entityId, hasMedia }: MediaPanelProps) {
  const volumeId = useVolumeEntityId(player, entityId);

  if (!hasMedia) {
    return volumeId === undefined ? null : (
      <Card label="Volume" className="mt-6">
        <VolumeControl entityId={volumeId} />
      </Card>
    );
  }

  return (
    <Card
      label={t({ en: "Playback", it: "Riproduzione" })}
      className="mt-6"
      actions={<PanelActions player={player} entityId={entityId} />}
    >
      <div className="flex flex-col gap-4">
        <MediaProgress entityId={entityId} />
        <TransportControls entityId={entityId} />
        {volumeId !== undefined && <VolumeControl entityId={volumeId} />}
      </div>
    </Card>
  );
}

/**
 * The TV's or the speaker's own volume, which is what the room hears, unless
 * only the app has one.
 */
function useVolumeEntityId(player: MediaPlayer, entityId: string): string | undefined {
  return useHassValue(({ states }) =>
    [player.entityId, entityId].find((id) => {
      const attributes = states[id]?.attributes;
      return (
        typeof attributes?.volume_level === "number" &&
        typeof attributes.supported_features === "number" &&
        (attributes.supported_features & MediaFeature.volumeSet) !== 0
      );
    }),
  );
}

/** "Move to… | Turn off". */
function PanelActions({ player, entityId }: { player: MediaPlayer; entityId: string }) {
  const spotifyId = useSpotifyId();
  const tv = useIsTv(player);
  const canTurnOff = useSupports(player.entityId, MediaFeature.turnOff);
  const canPause = useSupports(entityId, MediaFeature.pause);
  const hasSources = useHassValue(({ states }) => {
    const sources: unknown = spotifyId ? states[spotifyId]?.attributes.source_list : undefined;
    return Array.isArray(sources) && sources.length > 1;
  });
  const callService = useMediaService();
  const [moving, setMoving] = useState(false);

  const canMove = entityId === spotifyId && hasSources;
  const turnsOff = tv && canTurnOff && entityId !== spotifyId;
  const canStop = turnsOff || canPause;
  if (!canMove && !canStop) {
    return null;
  }

  return (
    <>
      <CardActions>
        {canMove && (
          <CardAction onClick={() => setMoving(true)}>
            {t({ en: "Move to…", it: "Sposta su…" })}
          </CardAction>
        )}
        {canStop && (
          <CardAction
            onClick={() =>
              void (turnsOff
                ? callService("media_player", "turn_off", player.entityId)
                : callService("media_player", "media_pause", entityId))
            }
          >
            {t({ en: "Turn off", it: "Spegni" })}
          </CardAction>
        )}
      </CardActions>
      {moving && spotifyId && (
        <Suspense>
          <MoveSheet spotifyId={spotifyId} onClosed={() => setMoving(false)} />
        </Suspense>
      )}
    </>
  );
}

/** "Remote", for TVs only. */
export function RemoteButton({ player }: { player: MediaPlayer }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} className={`mt-6 ${outlinedButtonClass}`}>
        {t({ en: "Remote", it: "Telecomando" })}
      </Button>
      {open && (
        <Suspense>
          <RemoteSheet player={player} onClosed={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
