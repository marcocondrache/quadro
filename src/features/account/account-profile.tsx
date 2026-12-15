import { UserIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar";
import { getUser } from "home-assistant-js-websocket";
import { useConnection, useHassUrl } from "@/lib/hass/hooks";

/** Who is signed in, and to which Home Assistant. */
export function AccountProfile() {
  const address = useHassUrl();
  const connection = useConnection();
  const { data: user } = useQuery({ queryKey: ["user"], queryFn: () => getUser(connection) });
  const name = user?.name;

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-14 rounded-full bg-elevated text-row text-ink">
        <AvatarFallback>
          {name ? (
            <span aria-hidden="true">{initials(name)}</span>
          ) : (
            <UserIcon weight="fill" className="size-6 text-ink-muted" aria-hidden="true" />
          )}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        {/* The height holds the line until the name arrives. */}
        <p className="min-h-[1lh] truncate text-row">{name}</p>
        <p className="truncate text-detail text-ink/60">{address}</p>
      </div>
    </div>
  );
}

/** For example "MR" for "Mario Rossi". */
function initials(name: string): string {
  const words = name.trim().split(/\s+/).slice(0, 2);
  return words
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}
