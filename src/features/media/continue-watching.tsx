import { FilmStripIcon } from "@phosphor-icons/react";
import { Button } from "@ui-sdk/react/button";
import type { Connection } from "home-assistant-js-websocket";
import { useEffect, useState } from "react";
import { useConnection, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useMediaService } from "./media-entity";
import { MediaShelf } from "./favorites";
import { useSignedPicture } from "./media-pictures";
import type { MediaPlayer } from "./media-players";

/** What `media_player/browse_media` answers. */
interface BrowsedMedia {
  title: string;
  media_content_id: string;
  media_content_type: string;
  can_play: boolean;
  can_expand: boolean;
  thumbnail?: string | null;
  children?: BrowsedMedia[];
}

/** "Continue watching": the On Deck of the Plex server, for a TV with a Plex client. */
export function ContinueWatching({ player }: { player: MediaPlayer }) {
  const plexId = usePlexClient(player);
  const items = useOnDeck(plexId);
  const callService = useMediaService();

  if (!plexId || !items || items.length === 0) {
    return null;
  }

  return (
    <MediaShelf title={t({ en: "Continue watching", it: "Continua a guardare" })}>
      {items.map((item) => (
        <li key={item.media_content_id} className="w-28 shrink-0">
          <Button
            onClick={() =>
              void callService("media_player", "play_media", plexId, {
                media_content_id: item.media_content_id,
                media_content_type: item.media_content_type,
              })
            }
            className="h-auto w-full flex-col items-stretch gap-2 rounded-md border-0 bg-transparent p-0 text-left whitespace-normal"
          >
            <Poster path={item.thumbnail ?? undefined} />
            <span className="line-clamp-2 text-label text-ink-muted">{item.title}</span>
          </Button>
        </li>
      ))}
    </MediaShelf>
  );
}

function Poster({ path }: { path: string | undefined }) {
  const url = useSignedPicture(path);

  return (
    <span className="flex aspect-[2/3] items-center justify-center overflow-hidden rounded-md bg-raised">
      {url ? (
        <img src={url} alt="" className="size-full object-cover" />
      ) : (
        <FilmStripIcon weight="fill" className="size-8 text-control" aria-hidden="true" />
      )}
    </span>
  );
}

/** The player's Plex app, while it is there to browse and to play on. */
function usePlexClient(player: MediaPlayer): string | undefined {
  return useHassValue(({ states }) =>
    player.apps.find((entityId) => {
      const entity = states[entityId];
      return entityId.includes("plex") && entity !== undefined && entity.state !== "unavailable";
    }),
  );
}

/** Undefined until Home Assistant answers, and when the On Deck can't be found. */
function useOnDeck(entityId: string | undefined): BrowsedMedia[] | undefined {
  const connection = useConnection();
  const [found, setFound] = useState<{ entityId: string; items: BrowsedMedia[] }>();

  useEffect(() => {
    if (!entityId) {
      return;
    }
    let current = true;
    findOnDeck(connection, entityId).then(
      (items) => {
        if (current) {
          setFound({ entityId, items });
        }
      },
      (error: unknown) => console.error("Could not browse Plex", error),
    );
    return () => {
      current = false;
    };
  }, [connection, entityId]);

  return found && found.entityId === entityId ? found.items : undefined;
}

function browse(connection: Connection, entityId: string, media?: BrowsedMedia) {
  return connection.sendMessagePromise<BrowsedMedia>({
    type: "media_player/browse_media",
    entity_id: entityId,
    ...(media && {
      media_content_id: media.media_content_id,
      media_content_type: media.media_content_type,
    }),
  });
}

const onDeckTitle = /^(on deck|continue watching|continua a guardare|in corso)$/i;
const hubsTitle = /^(recommended|consigliati|home)$/i;
const deepestLevel = 3;

/**
 * Plex puts the On Deck among its hubs, under the server, so the search walks
 * down a few levels and opens only the server and the hubs.
 */
async function findOnDeck(connection: Connection, entityId: string): Promise<BrowsedMedia[]> {
  let level = [await browse(connection, entityId)];

  for (let depth = 0; depth < deepestLevel; depth++) {
    const children = level.flatMap((media) => media.children ?? []);
    const onDeck = children.find(
      (child) => child.can_expand && onDeckTitle.test(child.title.trim()),
    );
    if (onDeck) {
      const { children: items = [] } = await browse(connection, entityId, onDeck);
      return items.filter((item) => item.can_play);
    }

    const next = children.filter(
      (child) =>
        child.can_expand &&
        (child.media_content_type === "server" || hubsTitle.test(child.title.trim())),
    );
    if (next.length === 0) {
      return [];
    }
    level = await Promise.all(next.map((child) => browse(connection, entityId, child)));
  }
  return [];
}
