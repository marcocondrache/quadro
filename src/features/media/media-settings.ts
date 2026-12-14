/** The keys of the TV remote, named as the integration of the `remote` entity expects them. */
export interface RemoteCommands {
  up: string;
  down: string;
  left: string;
  right: string;
  ok: string;
  back: string;
  home: string;
  volumeUp: string;
  volumeDown: string;
  channelUp: string;
  channelDown: string;
}

/** A place where media plays, whatever the app. */
export interface MediaPlayerSettings {
  /** "TV Soggiorno", "Cucina". */
  label: string;
  /** The TV's or the speaker's own `media_player`. */
  entityId: string;
  /** The `media_player`s of the apps that play on it: the Plex client, the Android TV or Chromecast entity. */
  apps?: string[];
  remote?: string;
  /** Needed only when the remote's integration doesn't use Android TV Remote's key names. */
  remoteCommands?: Partial<RemoteCommands>;
  /** The names Spotify gives this speaker in its `source`. */
  spotifySources?: string[];
  /** Offers the remote and "Continua a guardare". Left out, the entity's `device_class` decides. */
  tv?: boolean;
}

/** Something to play with one tap: a playlist, a radio station, a Plex library. */
export interface MediaFavorite {
  label: string;
  /** An address, or a path on Home Assistant. */
  picture?: string;
  /** As `media_player.play_media` takes it. A `spotify:` id plays through Spotify. */
  mediaContentId: string;
  mediaContentType: string;
}

export interface MediaSettings {
  players: MediaPlayerSettings[];
  favorites: MediaFavorite[];
}

/**
 * Where media plays in the house, for example:
 *
 * ```ts
 * {
 *   players: [
 *     {
 *       label: "TV Soggiorno",
 *       entityId: "media_player.tv_soggiorno",
 *       apps: ["media_player.plex_tv_soggiorno", "media_player.android_tv_soggiorno"],
 *       remote: "remote.tv_soggiorno",
 *       tv: true,
 *     },
 *     { label: "Cucina", entityId: "media_player.cucina", spotifySources: ["Cucina"] },
 *   ],
 *   favorites: [
 *     {
 *       label: "Jazz Classics",
 *       picture: "https://i.scdn.co/image/…",
 *       mediaContentId: "spotify:playlist:37i9dQZF1DXbITWG1ZJKYt",
 *       mediaContentType: "playlist",
 *     },
 *     { label: "Radio 3", mediaContentId: "https://…/radio3.mp3", mediaContentType: "music" },
 *   ],
 * }
 * ```
 *
 * While `players` is empty, every `media_player` but Spotify's is a player of
 * its own, and Spotify plays in the one whose name matches its `source`.
 */
export const mediaSettings: MediaSettings = {
  players: [],
  favorites: [],
};
