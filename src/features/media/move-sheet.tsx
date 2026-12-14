import { Sheet, SheetOption } from "@/components/sheet";
import { t } from "@/lib/i18n";
import { useMediaService, useStringAttribute, useStringListAttribute } from "./media-entity";
import { useMediaPlayers } from "./media-players";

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
            <SheetOption
              label={labelOf(source)}
              current={source === current}
              onChoose={() => {
                if (source !== current) {
                  void callService("media_player", "select_source", spotifyId, { source });
                }
              }}
            />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
