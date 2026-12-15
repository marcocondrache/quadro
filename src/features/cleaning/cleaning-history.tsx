import { useState } from "react";
import { Figure } from "@/components/figure";
import { Row } from "@/components/row";
import { Section } from "@/components/section";
import { onHass } from "@/features/media/media-pictures";
import { formatRecentDay, formatTime, formatWhole } from "@/lib/format";
import { useHassUrl, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { type Cleaning, cleaningResult, useCleanings } from "./cleanings";
import { drawPath, planFromMap } from "./floor-plan";
import { useMapData } from "./map-data";
import { PlanFrame, PlanLines, placeOverRoom } from "./plan-frame";
import { readNumber } from "./robot";

const { totals } = cleaningSettings;

/** The last cleanings beside the way the robot went in the chosen one. */
export function CleaningHistory() {
  const cleanings = useCleanings();
  const [chosenId, setChosenId] = useState<number>();
  const shown = cleanings.find(({ id }) => id === chosenId) ?? cleanings[0];

  if (shown === undefined) {
    return (
      <p className="mt-8 text-center text-detail text-ink-muted md:text-left">
        {t({ en: "No cleanings yet", it: "Ancora nessuna pulizia" })}
      </p>
    );
  }

  return (
    <div className="mt-2 grid gap-x-10 gap-y-3 [--plan-height:clamp(14rem,40svh,30rem)] @2xl:grid-cols-[minmax(0,1fr)_22rem] md:mt-5 md:gap-y-6 md:[--plan-height:clamp(24rem,calc(100svh-12rem),42rem)]">
      {/* Stays in sight while the list scrolls, as a tap there changes it. */}
      <div className="sticky top-0 z-10 -mx-7 self-start bg-canvas px-7 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:top-4 md:mx-0 md:p-0">
        <CleaningMap key={shown.id} cleaning={shown} />
      </div>
      <div className="min-w-0">
        <Totals />
        <Section title={t({ en: "Last cleanings", it: "Ultime pulizie" })} className="mt-8">
          <ul className="-mx-3 mt-2 space-y-1">
            {cleanings.map((cleaning) => (
              <li key={cleaning.id}>
                <Row
                  onClick={() => setChosenId(cleaning.id)}
                  aria-pressed={cleaning === shown}
                  title={formatRecentDay(cleaning.id * 1000)}
                  detail={cleaningResult(cleaning)}
                  trailing={
                    <span className="text-detail text-ink-muted tabular-nums">
                      {formatTime(cleaning.id * 1000)}
                    </span>
                  }
                  className="min-h-16 w-full px-3 py-2 aria-pressed:bg-raised"
                />
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}

function CleaningMap({ cleaning }: { cleaning: Cleaning }) {
  const picture = useCleaningPicture(cleaning);
  const answer = useMapData(picture && `${picture}&data=1`, picture && String(cleaning.id));
  const plan = answer ? planFromMap(answer) : undefined;

  if (picture === undefined) {
    return (
      <p className="flex h-(--plan-height) items-center justify-center text-detail text-ink-muted">
        {t({
          en: "The map of this cleaning is gone",
          it: "La mappa di questa pulizia non c'è più",
        })}
      </p>
    );
  }
  if (answer === null) {
    return (
      <img
        src={`${picture}&info=0`}
        alt={t({ en: "The way the robot went", it: "Il percorso del robot" })}
        className="h-(--plan-height) w-full object-contain"
      />
    );
  }

  return (
    <PlanFrame plan={plan} className="-mx-3 md:mx-0">
      {plan && (
        <>
          {plan.rooms.map((room) => (
            <div key={room.id} className="absolute bg-raised" style={placeOverRoom(plan, room)} />
          ))}
          <PlanLines plan={plan} path={answer?.path ? drawPath(answer.path) : undefined} />
        </>
      )}
    </PlanFrame>
  );
}

/** The address of the map of a past cleaning, which carries the time it began as its `v`. */
function useCleaningPicture({ id }: Cleaning): string | undefined {
  const hassUrl = useHassUrl();
  const picture = useHassValue(({ states }) => {
    const pictures: unknown =
      states[cleaningSettings.map]?.attributes.cleaning_history_picture ?? {};
    return Object.values(pictures as Record<string, string>).find((url) => url.endsWith(`v=${id}`));
  });
  return picture && onHass(hassUrl, picture);
}

function Totals() {
  const cleanings = useHassValue(({ states }) => readNumber(states, totals.cleanings));
  const area = useHassValue(({ states }) => readNumber(states, totals.area));
  const minutes = useHassValue(({ states }) => readNumber(states, totals.minutes));

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-4 empty:hidden">
      {cleanings !== undefined && (
        <Figure
          compact
          label={t({ en: "Cleanings", it: "Pulizie" })}
          value={formatWhole(cleanings)}
        />
      )}
      {area !== undefined && (
        <Figure
          compact
          label={t({ en: "Cleaned", it: "Superficie" })}
          value={formatWhole(area)}
          unit="m²"
        />
      )}
      {minutes !== undefined && (
        <Figure
          compact
          label={t({ en: "At work", it: "Al lavoro" })}
          value={formatWhole(minutes / 60)}
          unit="h"
        />
      )}
    </dl>
  );
}
