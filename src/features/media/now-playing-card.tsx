import { MusicNotesIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { joinDetails } from "@/lib/format";
import { pushTransition } from "@/layout/page-transition";
import { t } from "@/lib/i18n";
import { useStringAttribute } from "./media-entity";
import { useMediaArtist } from "./media-format";
import { useEntityPicture } from "./media-pictures";
import { type MediaPlayer, useLatestPlayer, useShownEntityId } from "./media-players";
import { MediaProgressLine } from "./media-progress";
import { PlayPauseButton } from "./playback-controls";

/**
 * The media card of "Now" on the overview: the player that started last.
 * Renders nothing while nothing plays.
 */
export function NowPlayingCard() {
  const player = useLatestPlayer();
  return player ? <PlayerCard key={player.id} player={player} /> : null;
}

function PlayerCard({ player }: { player: MediaPlayer }) {
  const entityId = useShownEntityId(player);
  const title = useStringAttribute(entityId, "media_title");
  const artist = useMediaArtist(entityId);
  const picture = useEntityPicture(entityId);

  return (
    <section
      aria-label={t({ en: "Now playing", it: "In riproduzione" })}
      className="relative -mx-3 flex items-center gap-4 overflow-hidden rounded-md bg-raised py-3 pr-2 pl-3 md:mx-0 md:pl-4"
    >
      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-elevated">
        {picture ? (
          <img src={picture} alt="" className="size-full object-cover" />
        ) : (
          <MusicNotesIcon weight="fill" className="size-6 text-control" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        {/* The link covers the card, and the button sits above it. */}
        <Link
          href={`/media?player=${encodeURIComponent(player.id)}`}
          transitionTypes={pushTransition}
          className="block truncate text-subtitle text-ink no-underline outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink-muted"
        >
          {title ?? player.label}
        </Link>
        <p className="truncate text-detail text-ink-muted">{joinDetails(artist, player.label)}</p>
      </div>
      <PlayPauseButton entityId={entityId} className="relative shrink-0" />
      <MediaProgressLine entityId={entityId} />
    </section>
  );
}
