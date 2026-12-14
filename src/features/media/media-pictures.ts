import { useEffect, useState } from "react";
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
  const [signed, setSigned] = useState<{ path: string; url: string }>();

  useEffect(() => {
    if (path === undefined || isAbsolute(path)) {
      return;
    }
    let current = true;
    connection
      .sendMessagePromise<{ path: string }>({
        type: "auth/sign_path",
        path,
        expires: signedSeconds,
      })
      .then(
        (answer) => {
          if (current) {
            setSigned({ path, url: onHass(hassUrl, answer.path) });
          }
        },
        (error: unknown) => console.error("Could not sign the path of a picture", error),
      );
    return () => {
      current = false;
    };
  }, [connection, hassUrl, path]);

  if (path === undefined) {
    return undefined;
  }
  if (isAbsolute(path)) {
    return path;
  }
  return signed?.path === path ? signed.url : undefined;
}
