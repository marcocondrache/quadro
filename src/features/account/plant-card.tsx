export interface PlantReading {
  label: string;
  value: string;
  /** How far to trust the value, for example "estimated". */
  note?: string;
}

interface PlantCardProps {
  name: string;
  model?: string;
  readings: PlantReading[];
}

/** An outlined card for one plant of the house, like a product in the Tesla app. */
export function PlantCard({ name, model, readings }: PlantCardProps) {
  return (
    <article className="h-full rounded-md border-2 border-line px-2.5 py-5 wrap-anywhere md:px-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="m-0 text-subtitle">{name}</h3>
        {model && <span className="text-right text-detail text-ink-muted">{model}</span>}
      </div>
      {readings.length > 0 && (
        <dl className="mt-3 space-y-1.5 text-detail">
          {readings.map(({ label, value, note }) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="m-0 text-right tabular-nums">
                {value}
                {note && <span className="block text-label text-ink-muted">{note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  );
}
