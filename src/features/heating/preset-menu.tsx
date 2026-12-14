import { LeafIcon } from "@phosphor-icons/react";
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { t } from "@/lib/i18n";
import { useRequested } from "@/lib/use-requested";
import { useClimateService } from "./climate";
import { presetLabel } from "./heating-labels";
import { panelButtonClass } from "./panel-button";

interface PresetMenuProps {
  entityId: string;
  presets: string[];
  current: string | undefined;
}

/** The preset of a zone, and the others it can take. */
export default function PresetMenu({ entityId, presets, current }: PresetMenuProps) {
  const callClimateService = useClimateService(entityId);
  const [shown, request] = useRequested(current, (preset) =>
    preset === undefined
      ? Promise.resolve(false)
      : callClimateService("set_preset_mode", { preset_mode: preset }),
  );
  const chosen = shown !== undefined && shown !== "none";
  const label = chosen ? presetLabel(shown) : t({ en: "Mode", it: "Modalità" });

  return (
    <Menu>
      <MenuTrigger
        aria-label={
          chosen ? t({ en: `${label}, change mode`, it: `${label}, cambia modalità` }) : label
        }
        className={`${panelButtonClass} text-ink-muted`}
      >
        <LeafIcon weight="fill" className="size-7" aria-hidden="true" />
        <span className="max-w-full truncate">{label}</span>
      </MenuTrigger>
      <MenuContent className="min-w-40 rounded-md border-0 bg-elevated p-1">
        <MenuRadioGroup value={shown ?? null} onValueChange={request}>
          {presets.map((preset) => (
            <MenuRadioItem
              key={preset}
              value={preset}
              closeOnSelect
              className="min-h-11 rounded-sm text-detail"
            >
              <MenuItemIndicator />
              {presetLabel(preset)}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
