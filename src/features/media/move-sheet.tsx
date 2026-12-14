import { CheckIcon } from "@phosphor-icons/react";
import { DrawerClose } from "@ui-sdk/react/drawer";
import { t } from "@/lib/i18n";
import { useMediaService, useStringAttribute, useStringListAttribute } from "./media-entity";
import { useMediaPlayers } from "./media-players";
import { Sheet } from "./sheet";

interface MoveSheetProps {
  spotifyId: string;
  onClosed: () => void;
}

/** Moves Spotify to another of its speakers. Load it lazily, as it brings the drawer. */
export default function MoveSheet({ spotifyId, onClosed }: MoveSheetProps) {
  const sources = useStringListAttribute(spotifyId, "source_list") ?? [];
  const current = useStringAttribute(spotifyId, "source");
  const players = useMediaPlayers();
  const callService = useMediaService();

  const labelOf = (source: string) =>
    players.find((player) => player.spotifySources.includes(source))?.label ?? source;

  return (
    <Sheet title={t({ en: "Move to…", it: "Sposta su…" })} onClosed={onClosed}>
      <ul className="-mx-2">
        {sources.map((source) => (
          <li key={source}>
            <DrawerClose
              aria-current={source === current || undefined}
              onClick={() => {
                if (source !== current) {
                  void callService("media_player", "select_source", spotifyId, { source });
                }
              }}
              className="h-14 w-full justify-between rounded-md border-0 bg-transparent px-3 text-left text-row hover:bg-elevated"
            >
              {labelOf(source)}
              {source === current && <CheckIcon className="size-5" aria-hidden="true" />}
            </DrawerClose>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
