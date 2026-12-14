import { MusicNotesIcon } from "@phosphor-icons/react";
import { Button } from "@ui-sdk/react/button";
import type { ReactNode } from "react";
import { Section } from "@/components/section";
import { useHassUrl, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { MediaFeature, useMediaService, useSupports } from "./media-entity";
import { onHass } from "./media-pictures";
import { type MediaPlayer, useSpotifyId } from "./media-players";
import { type MediaFavorite, mediaSettings } from "./media-settings";

const isSpotify = (favorite: MediaFavorite) => favorite.mediaContentId.startsWith("spotify:");

/** "Favorites": one tap plays it on the selected player. */
export function Favorites({ player }: { player: MediaPlayer }) {
  const spotifyId = useSpotifyId();
  const spotifySource = useSpotifySourceOf(player, spotifyId);
  const canPlayHere = useSupports(player.entityId, MediaFeature.playMedia);
  const hassUrl = useHassUrl();
  const callService = useMediaService();

  const favorites = mediaSettings.favorites.filter((favorite) =>
    isSpotify(favorite) ? spotifySource !== undefined : canPlayHere,
  );
  if (favorites.length === 0) {
    return null;
  }

  const play = async (favorite: MediaFavorite) => {
    const media = {
      media_content_id: favorite.mediaContentId,
      media_content_type: favorite.mediaContentType,
    };
    if (!isSpotify(favorite)) {
      await callService("media_player", "play_media", player.entityId, media);
      return;
    }
    if (spotifyId && spotifySource) {
      // Spotify plays on the speaker it is on, so it moves there first.
      if (
        await callService("media_player", "select_source", spotifyId, { source: spotifySource })
      ) {
        await callService("media_player", "play_media", spotifyId, media);
      }
    }
  };

  return (
    <MediaShelf title={t({ en: "Favorites", it: "Preferiti" })}>
      {favorites.map((favorite) => (
        <li key={favorite.mediaContentId} className="w-24 shrink-0">
          <Button
            onClick={() => void play(favorite)}
            className="h-auto w-full flex-col items-stretch gap-2 rounded-md border-0 bg-transparent p-0 text-left whitespace-normal"
          >
            <span className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-raised">
              {favorite.picture ? (
                <img
                  src={onHass(hassUrl, favorite.picture)}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <MusicNotesIcon weight="fill" className="size-8 text-control" aria-hidden="true" />
              )}
            </span>
            <span className="line-clamp-2 text-label text-ink-muted">{favorite.label}</span>
          </Button>
        </li>
      ))}
    </MediaShelf>
  );
}

/** The name Spotify knows the player by, while Spotify can see it. */
function useSpotifySourceOf(
  player: MediaPlayer,
  spotifyId: string | undefined,
): string | undefined {
  return useHassValue(({ states }) => {
    const sources: unknown = spotifyId ? states[spotifyId]?.attributes.source_list : undefined;
    if (!Array.isArray(sources)) {
      return undefined;
    }
    return player.spotifySources.find((source) => sources.includes(source));
  });
}

/** A titled, scrolling row of pictures. */
export function MediaShelf({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Section title={title} className="mt-8">
      <ul className="-mx-7 mt-4 flex gap-3 overflow-x-auto px-7 [scrollbar-width:none] md:mx-0 md:px-0">
        {children}
      </ul>
    </Section>
  );
}
