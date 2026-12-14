import { t } from "@/lib/i18n";

// Set by the image build from the release that semantic-release numbered.
const version = process.env.NEXT_PUBLIC_VERSION || t({ en: "Development", it: "Sviluppo" });

export function AppVersion() {
  return (
    <dl className="flex justify-between gap-4 text-detail">
      <dt>{t({ en: "Version", it: "Versione" })}</dt>
      <dd className="m-0 text-ink-muted tabular-nums">{version}</dd>
    </dl>
  );
}
