import { MusicNotesIcon, SpeakerHifiIcon, TelevisionIcon } from "@phosphor-icons/react";
import { useHassValue } from "@/lib/hass/hooks";
import { useStringAttribute } from "./media-entity";
import { useAppName, useIsVideo, useMediaSubtitle } from "./media-format";
import { useEntityPicture } from "./media-pictures";
import { type MediaPlayer, useIsTv } from "./media-players";

/** The picture and what plays, in the place the render takes on the other pages. */
export function NowPlaying({ entityId }: { entityId: string }) {
  const title = useStringAttribute(entityId, "media_title");
  const series = useStringAttribute(entityId, "media_series_title");
  const subtitle = useMediaSubtitle(entityId);
  const app = useAppName(entityId);
  const video = useIsVideo(entityId);
  const picture = useEntityPicture(entityId);

  return (
    <div className="mt-6 flex flex-col items-center text-center">
      <div
        className={`flex w-full items-center justify-center overflow-hidden rounded-md bg-raised ${
          video ? "aspect-video max-w-xl" : "aspect-square max-w-80"
        }`}
      >
        {picture ? (
          <img src={picture} alt="" className="size-full object-cover" />
        ) : (
          <MusicNotesIcon weight="fill" className="size-16 text-control" aria-hidden="true" />
        )}
      </div>
      <p className="mt-5 text-subtitle text-balance">{title ?? series}</p>
      {subtitle && <p className="mt-1 text-detail text-ink/70">{subtitle}</p>}
      {app && <p className="mt-1 text-label text-ink-muted">{app}</p>}
    </div>
  );
}

/** In place of the picture while the player has nothing to show. */
export function IdlePlayer({ player, entityId }: { player: MediaPlayer; entityId: string }) {
  const tv = useIsTv(player);
  const off = useHassValue(({ states }) => {
    const state = states[player.entityId]?.state ?? states[entityId]?.state;
    return state === undefined || ["off", "standby", "unavailable", "unknown"].includes(state);
  });
  const Icon = tv ? TelevisionIcon : SpeakerHifiIcon;

  return (
    <div className="mt-6 flex aspect-[2/1] max-h-64 w-full flex-col items-center justify-center rounded-md bg-raised/50 text-center">
      <Icon weight="fill" className="size-12 text-control" aria-hidden="true" />
      <p className="mt-4 text-row">{player.label}</p>
      <p className="text-detail text-ink-muted">{off ? "Spento" : "In pausa"}</p>
    </div>
  );
}
