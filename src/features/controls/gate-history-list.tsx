import type { ReactNode } from "react";
import { formatDay, formatTime } from "@/lib/format";
import { t } from "@/lib/i18n";
import { historyDays, useGateHistory, type GatePress } from "./gate-history";

const gateTexts = {
  pedestrian: {
    label: t({ en: "Pedestrian gate", it: "Cancelletto" }),
    done: t({ en: "Opened", it: "Aperto" }),
  },
  // The same command opens and closes it.
  driveway: {
    label: t({ en: "Driveway gate", it: "Cancello" }),
    done: t({ en: "Operated", it: "Azionato" }),
  },
};

export function GateHistoryList() {
  const history = useGateHistory();

  if (history === undefined) {
    return null;
  }
  if (history === "failed") {
    return <Note>{t({ en: "History unavailable", it: "Storico non disponibile" })}</Note>;
  }
  if (history.length === 0) {
    return (
      <Note>
        {t({
          en: `No commands in the last ${historyDays} days`,
          it: `Nessun comando negli ultimi ${historyDays} giorni`,
        })}
      </Note>
    );
  }

  const days = new Map<string, GatePress[]>();
  for (const press of history) {
    const label = dayLabel(press.time);
    days.set(label, [...(days.get(label) ?? []), press]);
  }
  return (
    <div className="mt-4 md:max-w-4xl">
      {[...days].map(([label, presses]) => (
        <section key={label} className="mt-6 first:mt-0">
          <h2 className="text-subtitle text-ink-muted">{label}</h2>
          <ul className="mt-1">
            {presses.map((press) => (
              <li key={`${press.gate} ${press.time}`}>
                <PressRow {...press} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-8 text-center text-detail text-ink-muted md:text-left">{children}</p>;
}

function PressRow({ gate, time, userName }: GatePress) {
  const { label, done } = gateTexts[gate];

  return (
    <div className="flex items-start gap-4 py-3 text-row">
      <span className="min-w-0 flex-1">
        <span className="block">{label}</span>
        {userName !== undefined && (
          <span className="block text-detail text-ink-muted">
            {t({ en: `${done} by ${userName}`, it: `${done} da ${userName}` })}
          </span>
        )}
      </span>
      <time dateTime={new Date(time).toISOString()} className="tabular-nums">
        {formatTime(time)}
      </time>
    </div>
  );
}

/** "Today", "Yesterday", then the date. */
function dayLabel(time: number): string {
  const now = new Date();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const date = new Date(time).toDateString();

  if (date === now.toDateString()) {
    return t({ en: "Today", it: "Oggi" });
  }
  return date === yesterday.toDateString() ? t({ en: "Yesterday", it: "Ieri" }) : formatDay(time);
}
