import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { IconButton } from "@/components/icon-button";
import { useHassUrl } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";

/** Opens Home Assistant's automations, where they are edited. */
export function AutomationsLink() {
  const hassUrl = useHassUrl();

  if (hassUrl === "") {
    return null;
  }
  return (
    <IconButton
      render={
        <a href={`${hassUrl}/config/automation/dashboard`} target="_blank" rel="noreferrer" />
      }
      aria-label={t({
        en: "Open the automations in Home Assistant",
        it: "Apri le automazioni in Home Assistant",
      })}
      className="-mr-2.5"
    >
      <ArrowSquareOutIcon weight="bold" className="size-6" aria-hidden="true" />
    </IconButton>
  );
}
