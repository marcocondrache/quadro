import { useToday } from "@/lib/clock";
import { t } from "@/lib/i18n";
import { AutomationCard } from "./automation-card";
import { formatMoment } from "./dates";
import { soonest, type Schedule } from "./use-schedules";

interface ScheduleSectionProps {
  label: string;
  schedules: Schedule[];
}

export function ScheduleSection({ label, schedules }: ScheduleSectionProps) {
  const today = useToday();
  const next = soonest(schedules)?.next;

  return (
    <section className="py-6 first:pt-0">
      <h2 className="text-title">{label}</h2>
      {next !== undefined && (
        <p className="text-detail text-ink-muted">
          {t({
            en: `Next: ${formatMoment(next, today)}`,
            it: `Prossimo: ${formatMoment(next, today)}`,
          })}
        </p>
      )}
      <ul className="mt-4 space-y-3">
        {schedules.map(({ entityId, when }) => (
          <li key={entityId}>
            <AutomationCard entityId={entityId} when={when} />
          </li>
        ))}
      </ul>
    </section>
  );
}
