/** A live value hanging from a thin line, like the callouts around the house in the Tesla app. */
export function Reading({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col-reverse justify-end border-l border-control pb-6 pl-3">
      <dt className="text-label text-ink-muted uppercase">{label}</dt>
      <dd className="text-row tabular-nums">{value}</dd>
    </div>
  );
}
