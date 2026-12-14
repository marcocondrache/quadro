import { EqualizerIcon } from "@phosphor-icons/react";
import { Button } from "@ui-sdk/react/button";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { type MediaPlayer, usePlayingPlayerIds } from "./media-players";

interface PlayerChipsProps {
  players: MediaPlayer[];
  selectedId: string;
}

/** A scrolling row of the players, the ones playing first. */
export function PlayerChips({ players, selectedId }: PlayerChipsProps) {
  const playing = usePlayingPlayerIds();
  const ordered = [
    ...playing.flatMap((id) => players.filter((player) => player.id === id)),
    ...players.filter((player) => !playing.includes(player.id)),
  ];

  return (
    <nav aria-label={t({ en: "Players", it: "Lettori" })} className="-mx-7 mt-6 md:mx-0">
      <ul className="flex gap-2 overflow-x-auto px-7 [scrollbar-width:none] md:px-0">
        {ordered.map((player) => (
          <li key={player.id} className="shrink-0">
            <Button
              render={
                <Link
                  href={`/media?player=${encodeURIComponent(player.id)}`}
                  replace
                  scroll={false}
                />
              }
              aria-current={player.id === selectedId || undefined}
              className="h-10 gap-2 rounded-md border-0 bg-raised px-4 text-detail text-ink-muted no-underline hover:text-ink aria-[current=true]:bg-elevated aria-[current=true]:text-ink"
            >
              {playing.includes(player.id) && (
                <EqualizerIcon weight="bold" className="size-4" aria-hidden="true" />
              )}
              {player.label}
              {playing.includes(player.id) && (
                <span className="sr-only">{t({ en: ", playing", it: ", in riproduzione" })}</span>
              )}
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
