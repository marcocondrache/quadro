import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";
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
  const { data } = useQuery({
    queryKey: ["map", url && new URL(url).pathname, version],
    queryFn:
      url === undefined || version === undefined
        ? skipToken
        : ({ signal }) => fetchMap(url, cache, signal),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    // A cleaning brings a new map every few seconds. The browser keeps those worth keeping.
    gcTime: 0,
    // It comes over HTTP, so it doesn't wait for the websocket.
    networkMode: "always",
  });
  return data;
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
