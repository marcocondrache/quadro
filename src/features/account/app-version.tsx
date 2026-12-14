// Set by the image build from the release that semantic-release numbered.
const version = process.env.NEXT_PUBLIC_VERSION || "Sviluppo";

export function AppVersion() {
  return (
    <dl className="flex justify-between gap-4 text-detail">
      <dt>Versione</dt>
      <dd className="m-0 text-ink-muted tabular-nums">{version}</dd>
    </dl>
  );
}
