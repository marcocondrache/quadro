import { CloudRainIcon, CloudSnowIcon, ThermometerHotIcon } from "@phosphor-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ReadingRow, Row, RowCaret } from "@/components/row";
import { Section } from "@/components/section";
import { t } from "@/lib/i18n";
import { useCurrentHour } from "./current-hour";
import { floorWaterAt } from "./floor-water";
import { useForecast } from "./forecast";
import { nightLow, wetStretch } from "./forecast-readings";
import { formatTemperature } from "./weather-format";
import { pushTransition } from "@/layout/page-transition";

/**
 * What the weather means for the house. Rows passed as children come first; they
 * are `HouseRow`s, and the section stays hidden while there is no row at all.
 */
export function HouseRows({ children }: { children?: ReactNode }) {
  return (
    <Section
      divided
      title={t({ en: "For the house", it: "Per la casa" })}
      className="hidden has-[li]:block"
    >
      <ul className="-mx-3 mt-2">
        {children}
        <HeatingRow />
        <RainRow />
      </ul>
    </Section>
  );
}

interface HouseRowProps {
  /** An icon of 24 px. */
  icon: ReactNode;
  title: string;
  detail: string;
  /** The page the row opens. Without one, it is only a reading. */
  href?: string;
}

export function HouseRow({ icon, title, detail, href }: HouseRowProps) {
  const muted = <span className="flex text-ink-muted">{icon}</span>;

  return (
    <li>
      {href ? (
        <Row
          render={<Link href={href} transitionTypes={pushTransition} />}
          className="min-h-16 w-full px-3 py-2"
          icon={muted}
          title={title}
          detail={detail}
          trailing={<RowCaret />}
        />
      ) : (
        <ReadingRow icon={muted} title={title} detail={detail} className="px-3 py-2" />
      )}
    </li>
  );
}

function HeatingRow() {
  const forecast = useForecast("hourly");
  const now = useCurrentHour();
  const low = forecast && nightLow(forecast, now);
  const water = low === undefined ? undefined : floorWaterAt(low);
  if (low === undefined || water === undefined) {
    return null;
  }

  return (
    <HouseRow
      href="/heating"
      icon={<ThermometerHotIcon weight="fill" className="size-6" aria-hidden="true" />}
      title={t({ en: "Heating", it: "Riscaldamento" })}
      detail={t({
        en: `Tonight ${formatTemperature(low)}: floor water at ${formatTemperature(water)} · estimate`,
        it: `Stanotte ${formatTemperature(low)}: acqua del pavimento a ${formatTemperature(water)} · stima`,
      })}
    />
  );
}

function RainRow() {
  const forecast = useForecast("hourly");
  const now = useCurrentHour();
  const stretch = forecast && wetStretch(forecast, now);
  if (!stretch) {
    return null;
  }
  const Glyph = stretch.snow ? CloudSnowIcon : CloudRainIcon;

  return (
    <HouseRow
      icon={<Glyph weight="fill" className="size-6" aria-hidden="true" />}
      title={stretch.title}
      detail={stretch.detail}
    />
  );
}
