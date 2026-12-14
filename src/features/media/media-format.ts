import { joinDetails } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";

/** For example "3:07", or "1:02:03" past an hour. */
export function formatDuration(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = String(whole % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}

const videoTypes = new Set(["movie", "tvshow", "episode", "video", "channel", "season"]);

/** Video gets a 16:9 frame, music a square cover. */
export function useIsVideo(entityId: string): boolean {
  return useHassValue(({ states }) => {
    const type = states[entityId]?.attributes.media_content_type;
    return typeof type === "string" && videoTypes.has(type);
  });
}

/** "Miles Davis · Kind of Blue", or "Severance · S2 E5". */
export function useMediaSubtitle(entityId: string): string | undefined {
  return useHassValue(({ states }) => {
    const attributes = states[entityId]?.attributes;
    if (!attributes) {
      return undefined;
    }
    const text = (name: string) => {
      const value: unknown = attributes[name];
      return typeof value === "string" && value !== "" ? value : undefined;
    };
    const number = (name: string) => {
      const value: unknown = attributes[name];
      return typeof value === "number" || (typeof value === "string" && value !== "")
        ? String(value)
        : undefined;
    };

    const series = text("media_series_title");
    if (series) {
      const season = number("media_season");
      const episode = number("media_episode");
      const place = [season && `S${season}`, episode && `E${episode}`].filter(Boolean).join(" ");
      return joinDetails(series, place || undefined);
    }
    return (
      joinDetails(text("media_artist") ?? text("media_album_artist"), text("media_album_name")) ||
      undefined
    );
  });
}

/** Whoever made it, for a single line: the artist, or the series. */
export function useMediaArtist(entityId: string): string | undefined {
  return useHassValue(({ states }) => {
    const attributes = states[entityId]?.attributes;
    const artist: unknown = attributes?.media_artist ?? attributes?.media_series_title;
    return typeof artist === "string" && artist !== "" ? artist : undefined;
  });
}

/** "Spotify", "Plex": the app's name, or Spotify's own entity. */
export function useAppName(entityId: string): string | undefined {
  return useHassValue(({ states }) => {
    const appName: unknown = states[entityId]?.attributes.app_name;
    if (typeof appName === "string" && appName !== "") {
      return appName;
    }
    return entityId.startsWith("media_player.spotify_") ? "Spotify" : undefined;
  });
}
