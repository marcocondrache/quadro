import { useHassValue } from "@/lib/hass/hooks";
import { PageHeader } from "@/layout/page-header";
import { useToday } from "@/lib/clock";
import { t } from "@/lib/i18n";
import { AutomationsLink } from "./automations-link";
import { formatUpcoming } from "./dates";
import { HotWaterCard } from "./hot-water-card";
import { groupedBySubject } from "./listed-automations";
import { ScheduleSection } from "./schedule-section";
import { soonest, useSchedules, type Schedules as ListedSchedules } from "./use-schedules";

export function Schedules() {
  const { loaded, sections } = useSchedules();
  const status = useNextStatus(sections);

  return (
    <>
      <PageHeader
        title={t({ en: "Schedules", it: "Programmi" })}
        status={loaded ? status : ""}
        action={<AutomationsLink />}
      />
      <div className="-mx-3 mt-6 divide-y divide-line *:px-3 md:mx-0 md:*:px-0">
        {sections.map((section) => (
          <ScheduleSection key={section.label} {...section} />
        ))}
        <div className="py-6 first:pt-0">
          <HotWaterCard />
        </div>
      </div>
    </>
  );
}

/** For example "Next: Blind at 17:12". */
function useNextStatus(sections: ListedSchedules["sections"]): string | undefined {
  const today = useToday();
  const [next] = sections
    .flatMap(({ label, schedules }) => {
      const first = soonest(schedules);
      return first ? [{ ...first, label }] : [];
    })
    .sort((first, second) => first.next - second.next);
  const name = useHassValue(
    (state) => state.states[next?.entityId ?? ""]?.attributes.friendly_name,
  );

  if (!next) {
    return undefined;
  }
  // Without subjects, only the automation's own name says what comes next.
  const subject = groupedBySubject ? next.label : (name ?? next.entityId);
  const upcoming = formatUpcoming(next.next, today);
  return t({ en: `Next: ${subject} ${upcoming}`, it: `Prossimo: ${subject} ${upcoming}` });
}
