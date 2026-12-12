import type { ComponentProps } from "react";

const slats = [72, 108, 144, 180];

/** A venetian blind in the style of the filled Phosphor icons, which have none. */
export function BlindIcon({ className }: Pick<ComponentProps<"svg">, "className">) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" className={className} aria-hidden="true">
      <rect x="32" y="32" width="192" height="28" rx="8" />
      {slats.map((y) => (
        <rect key={y} x="44" y={y} width="168" height="22" rx="8" />
      ))}
      <rect x="32" y="212" width="192" height="16" rx="8" />
    </svg>
  );
}
