import { skipToken, useQuery } from "@tanstack/react-query";
import { useConnection, useHassUrl } from "@/lib/hass/hooks";
import { useStringAttribute } from "./media-entity";

function isAbsolute(url: string): boolean {
  return /^[a-z][a-z\d+.-]*:/i.test(url);
}

/** Home Assistant gives pictures as paths on itself, and this app runs elsewhere. */
export function onHass(hassUrl: string, url: string): string {
  return isAbsolute(url) ? url : `${hassUrl}${url.startsWith("/") ? "" : "/"}${url}`;
}

/** The entity's `entity_picture`, which already carries its own access token. */
export function useEntityPicture(entityId: string): string | undefined {
  const hassUrl = useHassUrl();
  const picture = useStringAttribute(entityId, "entity_picture");
  return picture === undefined ? undefined : onHass(hassUrl, picture);
}

const signedSeconds = 60 * 60;

/**
 * Pictures of browsed media go through Home Assistant's proxy, which needs a
 * signed path because an `<img>` can't send the access token.
 */
export function useSignedPicture(path: string | undefined): string | undefined {
  const connection = useConnection();
  const hassUrl = useHassUrl();
  const { data: signed } = useQuery({
    queryKey: ["signed-path", path],
    queryFn:
      path === undefined || isAbsolute(path)
        ? skipToken
        : () =>
            connection.sendMessagePromise<{ path: string }>({
              type: "auth/sign_path",
              path,
              expires: signedSeconds,
            }),
    // A new signature would load the same picture again, and an old one expires: each
    // lasts as long as what shows it.
    staleTime: Infinity,
    gcTime: 0,
  });

  if (path !== undefined && isAbsolute(path)) {
    return path;
  }
  return signed && onHass(hassUrl, signed.path);
}
