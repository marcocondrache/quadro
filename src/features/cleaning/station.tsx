import { DropIcon, TrashIcon, WindIcon } from "@phosphor-icons/react";
import { ControlBar, ControlButton } from "@/components/control-bar";
import { Section } from "@/components/section";
import { isAvailable, useEntityService, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { readNumber, robotActivity, robotId, stationProblems } from "./robot";
import { dryingLabel } from "./station-detail";

const { washMops, dryMops, emptyDust } = cleaningSettings.station;

const start = t({ en: "Start", it: "Avvia" });

/** What the station does on request. The buttons for the mops also stop it. */
export function Station() {
  const known = useHassValue(({ states }) =>
    [washMops, dryMops, emptyDust].some((button) => isAvailable(states[button])),
  );
  const activity = useHassValue(({ states }) => robotActivity(states));
  const washing = activity === "washing" || activity === "clean_add_water";
  const drying = activity === "drying";
  const emptying = activity === "auto_emptying";
  const canWash = useCan("washing_available");
  const canDry = useCan("drying_available");
  const canEmpty = useCan("dust_collection_available");
  const press = usePress();

  if (!known) {
    return null;
  }

  return (
    <Section title={t({ en: "Station", it: "Stazione" })} detail={<StationStatus />}>
      <ControlBar label={t({ en: "Station", it: "Stazione" })}>
        <ControlButton
          icon={DropIcon}
          label={t({ en: "Wash mops", it: "Lava panni" })}
          detail={washing ? t({ en: "Pause", it: "Pausa" }) : start}
          active={washing}
          disabled={!washing && !canWash}
          onClick={() => press(washMops)}
        />
        <ControlButton
          icon={WindIcon}
          label={t({ en: "Dry mops", it: "Asciuga panni" })}
          detail={drying ? t({ en: "Stop", it: "Ferma" }) : start}
          active={drying}
          disabled={!drying && !canDry}
          onClick={() => press(dryMops)}
        />
        <ControlButton
          icon={TrashIcon}
          label={t({ en: "Empty dust", it: "Svuota polvere" })}
          detail={emptying ? t({ en: "Emptying", it: "Svuota" }) : start}
          active={emptying}
          disabled={emptying || !canEmpty}
          onClick={() => press(emptyDust)}
        />
      </ControlBar>
    </Section>
  );
}

/** What it needs, what it is doing, or that nothing is missing. */
function StationStatus() {
  const problems = useHassValue(({ states }) => stationProblems(states));
  const drying = useHassValue(({ states }) =>
    robotActivity(states) === "drying"
      ? dryingLabel(readNumber(states, cleaningSettings.dryingMinutesLeft))
      : undefined,
  );

  return problems === "" ? (
    (drying ??
      t({
        en: "Tanks, dust bag and detergent are in order",
        it: "Serbatoi, sacchetto e detersivo sono in ordine",
      }))
  ) : (
    <span className="whitespace-pre-line text-danger">{problems}</span>
  );
}

/** The robot refuses some requests, for example while it is away from the station. */
function useCan(attribute: string): boolean {
  return useHassValue(({ states }) => {
    const robot = states[robotId];
    return isAvailable(robot) && robot.attributes[attribute] === true;
  });
}

function usePress() {
  const callEntityService = useEntityService();
  return (button: string) => void callEntityService("button", "press", button);
}
