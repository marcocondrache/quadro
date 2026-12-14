import { t } from "@/lib/i18n";

/** The chance of rain or snow, once it is worth a mention. */
export function Chance({ percent }: { percent: number | null | undefined }) {
  const worthSaying = typeof percent === "number" && percent >= 20;
  return (
    <span className="block min-h-[1lh] text-label text-accent">
      {worthSaying && (
        <>
          <span className="sr-only">
            {t({ en: "Chance of rain ", it: "Probabilità di pioggia " })}
          </span>
          {Math.round(percent)}%
        </>
      )}
    </span>
  );
}
