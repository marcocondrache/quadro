"use client";

import { Button } from "@ui-sdk/react/button";
import { useSearchParams } from "next/navigation";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { ContinueWatching } from "./continue-watching";
import { Favorites } from "./favorites";
import { useMediaService } from "./media-entity";
import { MediaPanel, outlinedButtonClass, RemoteButton } from "./media-panel";
import {
  hasMedia,
  type MediaPlayer,
  useIsTv,
  useLatestPlayer,
  useMediaPlayers,
  usePlayingPlayerIds,
  useShownEntityId,
  useShownEntityIds,
} from "./media-players";
import { IdlePlayer, NowPlaying } from "./now-playing";
import { PlayerChips } from "./player-chips";

/**
 * Everything under the title. It reads the selected player from the address,
 * so it must sit inside a Suspense boundary.
 */
export function MediaView() {
  const players = useMediaPlayers();
  const latest = useLatestPlayer();
  const requested = useSearchParams().get("player");
  const selected = players.find((player) => player.id === requested) ?? latest ?? players[0];

  if (!selected) {
    return null;
  }

  return (
    <div className="md:max-w-xl">
      <PlayerChips players={players} selectedId={selected.id} />
      <SelectedPlayer key={selected.id} player={selected} />
      <PauseAll />
    </div>
  );
}

function SelectedPlayer({ player }: { player: MediaPlayer }) {
  const entityId = useShownEntityId(player);
  const active = useHassValue(({ states }) => hasMedia(states[entityId]));
  const tv = useIsTv(player);

  // Without media, there is little to control and "Preferiti" moves up.
  return (
    <>
      {active ? (
        <NowPlaying entityId={entityId} />
      ) : (
        <IdlePlayer player={player} entityId={entityId} />
      )}
      {!active && <Favorites player={player} />}
      <MediaPanel player={player} entityId={entityId} hasMedia={active} />
      {tv && <RemoteButton player={player} />}
      {active && <Favorites player={player} />}
      {tv && <ContinueWatching player={player} />}
    </>
  );
}

/** "Pause all", with two or more playing. */
function PauseAll() {
  const playing = usePlayingPlayerIds();
  const shown = useShownEntityIds();
  const callService = useMediaService();

  if (playing.length < 2) {
    return null;
  }

  const entityIds = playing.flatMap((id) => (shown[id] ? [shown[id]] : []));
  return (
    <Button
      onClick={() => void callService("media_player", "media_pause", entityIds)}
      className={`mt-8 ${outlinedButtonClass}`}
    >
      {t({ en: "Pause all", it: "Metti tutto in pausa" })}
    </Button>
  );
}
