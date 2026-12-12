import { ListIcon } from "@phosphor-icons/react";
import { IconButton } from "@/components/icon-button";
import { useHassActions, useNarrow } from "@/lib/hass/hooks";

export function AppHeader() {
  const narrow = useNarrow();
  const { toggleMenu } = useHassActions();

  return (
    <header className="flex items-center justify-between px-7 pt-6 pb-4 md:px-10">
      <span className="text-title">Nido</span>
      {narrow && (
        <IconButton aria-label="Apri il menu" onClick={toggleMenu} className="-mr-2.5">
          <ListIcon className="size-6" aria-hidden="true" />
        </IconButton>
      )}
    </header>
  );
}
