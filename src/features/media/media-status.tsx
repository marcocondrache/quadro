import { useHassValue } from "@/lib/hass/hooks";
import { joinDetails } from "@/lib/format";
import { t } from "@/lib/i18n";
import { snapshotOf } from "./media-players";

/** The status line of the page: "2 playing". */
export function MediaStatus() {
  const count = useHassValue(({ states }) => snapshotOf(states).playing.length);
  return count === 0
    ? t({ en: "Nothing playing", it: "Niente in riproduzione" })
    : t({ en: `${count} playing`, it: `${count} in riproduzione` });
}

/** For the menu row: "Blue in Green · Kitchen", or undefined while nothing plays. */
export function useMediaDetail(): string | undefined {
  return useHassValue(({ states }) => {
    const { players, playing, shown } = snapshotOf(states);
    const player = players.find(({ id }) => id === playing[0]);
    if (!player) {
      return undefined;
    }
    const title: unknown = states[shown[player.id] ?? ""]?.attributes.media_title;
    return joinDetails(typeof title === "string" && title !== "" ? title : undefined, player.label);
  });
}
