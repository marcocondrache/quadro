import { InfoIcon } from "@phosphor-icons/react";
import type { Connection } from "home-assistant-js-websocket";
import { useEffect, useState } from "react";
import { Card } from "@/components/card";
import { Leaving, leaveMilliseconds } from "@/components/leaving";
import { formatDecimal } from "@/lib/format";
import { useConnection, useHassValue } from "@/lib/hass/hooks";
import { totalWatts } from "@/lib/hass/power";
import { t } from "@/lib/i18n";
import { useEnergyEntities } from "./energy-entities";
import { statisticsInterval } from "./statistics";

/** In percent. */
const fullLevel = 95;
/** In kW: the tip comes above the first and leaves under the second, so it doesn't flicker. */
const enterKilowatts = 1;
const leaveKilowatts = 0.5;
const sustained = 10 * 60 * 1000;
/** Waits for the surplus to settle before asking the recorder, in case it hovers around 1 kW. */
const settle = 10 * 1000;

/**
 * The kW going to the grid while the batteries are full and more than 1 kW has
 * gone there for 10 minutes, until it falls under 0.5 kW. Undefined otherwise.
 */
export function useSurplus(): number | undefined {
  const connection = useConnection();
  const { power, batteryLevel } = useEnergyEntities();
  const full = useHassValue(({ states }) => {
    const level = Number.parseFloat(batteryLevel ? (states[batteryLevel]?.state ?? "") : "");
    return level > fullLevel;
  });
  const exported = useHassValue(({ states }) => {
    const grid = totalWatts(states, power.grid);
    return grid !== undefined && grid < 0 ? Math.round(-grid / 100) / 10 : 0;
  });
  const [shown, setShown] = useState(false);

  const surplus = full && exported > enterKilowatts;
  // The ids as one string, so the effect doesn't start again on every render.
  const gridIds = power.grid.join(",");

  useEffect(() => {
    if (shown || !surplus) {
      return;
    }
    let cancelled = false;
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    const showAfter = (since: number) => {
      clearTimeout(showTimer);
      showTimer = setTimeout(() => setShown(true), Math.max(0, since + sustained - Date.now()));
    };
    showAfter(Date.now());

    // The surplus may have started before the page opened: the recorder knows since when.
    const askTimer = setTimeout(() => {
      exportStart(connection, gridIds.split(",")).then(
        (since) => {
          if (!cancelled && since !== undefined) {
            showAfter(since);
          }
        },
        (error: unknown) => console.error("Could not read the recent energy sold", error),
      );
    }, settle);

    return () => {
      cancelled = true;
      clearTimeout(showTimer);
      clearTimeout(askTimer);
    };
  }, [shown, surplus, connection, gridIds]);

  // Once it leaves, the surplus has to last 10 minutes again before it comes back.
  if (shown && exported < leaveKilowatts) {
    setShown(false);
  }

  return shown ? exported : undefined;
}

/**
 * When the grid started taking more than 1 kW without a break, by the 5-minute
 * averages of the recorder. Undefined if the latest average is below it or old.
 */
async function exportStart(connection: Connection, gridIds: string[]): Promise<number | undefined> {
  const now = Date.now();
  const statistics = await connection.sendMessagePromise<
    Record<string, { start: number; mean?: number | null }[] | undefined>
  >({
    type: "recorder/statistics_during_period",
    start_time: new Date(now - 3 * sustained).toISOString(),
    period: "5minute",
    statistic_ids: gridIds,
    types: ["mean"],
    units: { power: "kW" },
  });

  const grid = new Map<number, number>();
  for (const id of gridIds) {
    for (const { start, mean } of statistics[id] ?? []) {
      grid.set(start, (grid.get(start) ?? 0) + (mean ?? Number.NaN));
    }
  }

  let since: number | undefined;
  let expected = now - (now % statisticsInterval) - statisticsInterval;
  // The recorder takes a moment to compile the last 5 minutes.
  if (!grid.has(expected)) {
    expected -= statisticsInterval;
  }
  while (-(grid.get(expected) ?? Number.NaN) > enterKilowatts) {
    since = expected;
    expected -= statisticsInterval;
  }
  return since;
}

/**
 * A tip like the Tesla app's charge tip, while the house has energy to spare. It
 * renders nothing at other times.
 */
export function SurplusTip() {
  const surplus = useSurplus();
  // What the tip says while it leaves.
  const [last, setLast] = useState(surplus);
  if (surplus !== undefined && surplus !== last) {
    setLast(surplus);
  }

  const leaving = surplus === undefined && last !== undefined;
  useEffect(() => {
    if (!leaving) {
      return;
    }
    const timer = setTimeout(() => setLast(undefined), leaveMilliseconds);
    return () => clearTimeout(timer);
  }, [leaving]);

  const shown = surplus ?? last;
  if (shown === undefined) {
    return null;
  }

  return (
    // The negative margin takes back the gap of the list it is in.
    <Leaving
      leaving={leaving}
      className="starting:opacity-0 motion-safe:data-leaving:-mt-3 motion-safe:starting:-mt-3 motion-safe:starting:grid-rows-[0fr]"
    >
      <Card>
        <div className="flex items-center gap-4">
          <InfoIcon weight="fill" className="size-6 shrink-0 text-battery" aria-hidden="true" />
          <div>
            <h3 className="text-subtitle text-battery">
              {t({ en: "Extra energy", it: "Energia in più" })}
            </h3>
            <p className="mt-0.5 text-detail text-ink-muted">
              {t({
                en: `Batteries full and ${formatDecimal(shown)} kW going to the grid: a good time for the washing machine and the dishwasher`,
                it: `Batterie piene e ${formatDecimal(shown)} kW verso la rete: buon momento per lavatrice e lavastoviglie`,
              })}
            </p>
          </div>
        </div>
      </Card>
    </Leaving>
  );
}
