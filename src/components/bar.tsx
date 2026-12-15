import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/react/meter";
import type { ComponentProps } from "react";
import { formatLocale } from "@/lib/i18n";

const tones = {
  accent: "bg-accent",
  muted: "bg-ink-muted",
  ink: "bg-ink",
  danger: "bg-danger",
};

type BarProps = Omit<ComponentProps<typeof Meter>, "children" | "className"> & {
  tone?: keyof typeof tones;
  /** The height, place and color of the track. */
  className?: string;
} & ({ "aria-label": string } | { "aria-hidden": true });

/** A thin bar filled as far as the value. Hide it when the text beside it already reads the value. */
export function Bar({ tone = "accent", className = "", ...meter }: BarProps) {
  return (
    <Meter
      {...meter}
      locale={formatLocale}
      className={`block min-w-0 overflow-hidden ${className}`}
    >
      <MeterTrack className="h-full rounded-[inherit] bg-transparent">
        <MeterIndicator className={`rounded-[inherit] ${tones[tone]}`} />
      </MeterTrack>
    </Meter>
  );
}
