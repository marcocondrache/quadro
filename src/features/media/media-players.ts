import type { HassEntities, HassEntity } from "home-assistant-js-websocket";
import { useHassValue } from "@/lib/hass/hooks";
import { formatLocale } from "@/lib/i18n";
import { mediaSettings, type MediaPlayerSettings, type RemoteCommands } from "./media-settings";

export interface MediaPlayer {
  /** For the address of the page: `/media?player=<id>`. */
  id: string;
  label: string;
  entityId: string;
  apps: string[];
  remote?: string;
  remoteCommands?: Partial<RemoteCommands>;
  spotifySources: string[];
  tv?: boolean;
}

export interface MediaSnapshot {
  players: MediaPlayer[];
  spotifyId: string | undefined;
  /** The entity each player shows, by player id. */
  shown: Record<string, string>;
  /** The ids of the players that play, the one that started last first. */
  playing: string[];
}

const prefix = "media_player.";
const spotifyPrefix = "media_player.spotify_";

function playerOf(settings: MediaPlayerSettings): MediaPlayer {
  return {
    ...settings,
    id: settings.entityId.slice(prefix.length),
    apps: settings.apps ?? [],
    spotifySources: settings.spotifySources ?? [],
  };
}

const configuredPlayers = mediaSettings.players.map(playerOf);

let cache: { states: HassEntities | undefined; snapshot: MediaSnapshot } = {
  states: undefined,
  snapshot: { players: [], spotifyId: undefined, shown: {}, playing: [] },
};

/**
 * Worked out once per state change, however many components read it. The
 * arrays keep their identity while their contents stay the same, so readers
 * re-render only when what they show changes.
 */
export function snapshotOf(states: HassEntities): MediaSnapshot {
  if (states === cache.states) {
    return cache.snapshot;
  }
  const previous = cache.snapshot;

  const spotifyId = findSpotify(states, previous.spotifyId);
  const players =
    configuredPlayers.length > 0 ? configuredPlayers : discoverPlayers(states, previous.players);

  const shown: Record<string, string> = {};
  for (const player of players) {
    shown[player.id] = shownEntityOf(states, player, spotifyId);
  }

  const playing = players
    .filter((player) => states[shown[player.id] ?? ""]?.state === "playing")
    .sort((a, b) => startedAt(states, shown[b.id]) - startedAt(states, shown[a.id]))
    .map((player) => player.id);

  const snapshot: MediaSnapshot = {
    players,
    spotifyId,
    shown: sameRecord(shown, previous.shown) ? previous.shown : shown,
    playing: sameList(playing, previous.playing) ? previous.playing : playing,
  };
  cache = { states, snapshot };
  return snapshot;
}

function findSpotify(states: HassEntities, previous: string | undefined): string | undefined {
  if (previous && states[previous]) {
    return previous;
  }
  return Object.keys(states).find((entityId) => entityId.startsWith(spotifyPrefix));
}

/** One player per `media_player`, until the settings list them. */
function discoverPlayers(states: HassEntities, previous: MediaPlayer[]): MediaPlayer[] {
  const players = Object.values(states)
    .filter(
      ({ entity_id: entityId }) =>
        entityId.startsWith(prefix) && !entityId.startsWith(spotifyPrefix),
    )
    .map((entity) => {
      const label = String(entity.attributes.friendly_name ?? entity.entity_id);
      return playerOf({ label, entityId: entity.entity_id, spotifySources: [label] });
    })
    .sort((a, b) => a.label.localeCompare(b.label, formatLocale));

  const same =
    players.length === previous.length &&
    players.every(
      (player, index) =>
        player.entityId === previous[index]?.entityId && player.label === previous[index]?.label,
    );
  return same ? previous : players;
}

const off = new Set(["off", "standby", "unavailable", "unknown"]);

/**
 * A player shows whichever of its entities plays, the one that started last if
 * more than one does: the living room TV shows its Plex client while Plex plays
 * on it. Otherwise a paused app, unless the TV or the speaker itself is off.
 */
function shownEntityOf(states: HassEntities, player: MediaPlayer, spotifyId?: string): string {
  const entities = [player.entityId, ...player.apps]
    .map((entityId) => states[entityId])
    .filter((entity) => entity !== undefined);

  const spotify = spotifyId ? states[spotifyId] : undefined;
  const spotifySource = spotify?.attributes.source;
  if (
    spotify &&
    typeof spotifySource === "string" &&
    player.spotifySources.includes(spotifySource)
  ) {
    entities.push(spotify);
  }

  const latest = (state: string) =>
    entities
      .filter((entity) => entity.state === state)
      .sort((a, b) => Date.parse(b.last_changed) - Date.parse(a.last_changed))[0];

  const main = states[player.entityId];
  const mainIsOff = main === undefined || off.has(main.state);
  const shown =
    latest("playing") ?? latest("buffering") ?? (mainIsOff ? undefined : latest("paused"));
  return shown?.entity_id ?? player.entityId;
}

function startedAt(states: HassEntities, entityId: string | undefined): number {
  const changed = entityId ? states[entityId]?.last_changed : undefined;
  return changed ? Date.parse(changed) : 0;
}

function sameList(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

function sameRecord(a: Record<string, string>, b: Record<string, string>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

export function useMediaPlayers(): MediaPlayer[] {
  return useHassValue(({ states }) => snapshotOf(states).players);
}

/** The players that play, the one that started last first. */
export function usePlayingPlayerIds(): string[] {
  return useHassValue(({ states }) => snapshotOf(states).playing);
}

/** The player that started last, while anything plays. */
export function useLatestPlayer(): MediaPlayer | undefined {
  return useHassValue(({ states }) => {
    const { players, playing } = snapshotOf(states);
    return players.find((player) => player.id === playing[0]);
  });
}

/** The entity whose media the player shows. */
export function useShownEntityId(player: MediaPlayer): string {
  return useHassValue(({ states }) => snapshotOf(states).shown[player.id] ?? player.entityId);
}

/** The entity each player shows, by player id. */
export function useShownEntityIds(): Record<string, string> {
  return useHassValue(({ states }) => snapshotOf(states).shown);
}

export function useSpotifyId(): string | undefined {
  return useHassValue(({ states }) => snapshotOf(states).spotifyId);
}

/** Whether there is media to show: playing, or paused on something. */
export function hasMedia(entity: HassEntity | undefined): boolean {
  return (
    entity !== undefined &&
    ["playing", "paused", "buffering"].includes(entity.state) &&
    (typeof entity.attributes.media_title === "string" ||
      typeof entity.attributes.media_series_title === "string")
  );
}

export function isTv(states: HassEntities, player: MediaPlayer): boolean {
  return (
    player.tv ??
    (player.remote !== undefined || states[player.entityId]?.attributes.device_class === "tv")
  );
}

export function useIsTv(player: MediaPlayer): boolean {
  return useHassValue(({ states }) => isTv(states, player));
}
