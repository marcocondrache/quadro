import { useEffect, useEffectEvent, useState } from "react";
import { useEntityPicture } from "@/features/media/media-pictures";
import type { MapData } from "./floor-plan";

/** Past this, the page goes on with what the websocket tells of the floor. */
const patienceMilliseconds = 4000;

/** Undefined until the first answer, then null whenever there is none. */
export type MapAnswer = MapData | null | undefined;

/**
 * A map that the integration serves as JSON, next to the picture of a camera. It can't be read
 * where Home Assistant doesn't allow the origin of quadro, so there must be something to show
 * without it. It is asked for again when `version` changes, not with every new token in `url`.
 */
export function useMapData(
  url: string | undefined,
  version: string | undefined,
  cache: RequestCache = "default",
): MapAnswer {
  const [answer, setAnswer] = useState<MapAnswer>();

  const ask = useEffectEvent((signal: AbortSignal) =>
    url === undefined ? Promise.resolve(null) : fetchMap(url, cache, signal),
  );

  useEffect(() => {
    if (version === undefined) {
      return;
    }
    const asking = new AbortController();
    void ask(asking.signal).then((map) => {
      if (!asking.signal.aborted) {
        setAnswer(map);
      }
    });
    return () => asking.abort();
  }, [version]);

  return answer;
}

async function fetchMap(
  url: string,
  cache: RequestCache,
  signal: AbortSignal,
): Promise<MapData | null> {
  try {
    const response = await fetch(url, {
      cache,
      signal: AbortSignal.any([signal, AbortSignal.timeout(patienceMilliseconds)]),
    });
    return response.ok ? ((await response.json()) as MapData) : null;
  } catch {
    return null;
  }
}

/** The address of the JSON of a camera's map. Its `v` changes with the map. */
export function useMapUrl(camera: string) {
  const url = useEntityPicture(camera)?.replace(
    "/api/camera_proxy/",
    "/api/camera_map_data_proxy/",
  );
  const version = url === undefined ? undefined : new URL(url).searchParams.get("v");
  return { url, version: version ?? undefined };
}
