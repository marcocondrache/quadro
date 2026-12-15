import { Button, type ButtonProps } from "@ui-sdk/react/button";
import type { ReactNode } from "react";

/** Above or below the artwork, and on which side of its line the text goes. */
const placements = {
  "above-right": {
    line: "top-[calc(var(--frame-top)+var(--sky-band))] bottom-(--device-bottom) items-start border-l pl-1.5",
    text: "justify-start text-left",
  },
  "below-right": {
    line: "top-(--device-top) min-h-[calc(var(--frame-bottom)-var(--device-top))] items-end border-l pl-1.5",
    text: "justify-end text-left",
  },
  "below-left": {
    line: "top-(--device-top) min-h-[calc(var(--frame-bottom)-var(--device-top))] -translate-x-full items-end border-r pr-1.5",
    text: "justify-end text-right",
  },
};

interface CalloutLineProps {
  /** What the line points at, in the pixels of the artwork. */
  point: number[];
  artwork: { width: number; height: number };
  placement: keyof typeof placements;
  /** A `CalloutButton` or a reading with the same placement. */
  children: ReactNode;
}

/** A thin line that points at a device in the artwork, with its reading or button at the end. */
export function CalloutLine({ point, artwork, placement, children }: CalloutLineProps) {
  const [x, y] = point;
  const position = {
    left: `${(x / artwork.width) * 100}%`,
    "--device-top": `${(y / artwork.height) * 100}%`,
    "--device-bottom": `${(1 - y / artwork.height) * 100}%`,
  };

  return (
    <li
      className={`absolute flex border-ink/35 whitespace-nowrap ${placements[placement].line}`}
      style={position}
    >
      {children}
    </li>
  );
}

interface CalloutButtonProps extends Omit<ButtonProps, "className"> {
  placement: keyof typeof placements;
}

export function CalloutButton({ placement, ...button }: CalloutButtonProps) {
  return (
    <Button
      {...button}
      className={`h-auto min-h-11 min-w-11 flex-col items-stretch gap-0 rounded-md border-0 bg-transparent px-1.5 outline-ink hover:bg-ink/10 ${placements[placement].text}`}
    />
  );
}

interface CalloutProps extends Omit<CalloutLineProps, "children"> {
  value: string;
  label: string;
  detail?: string;
}

/** A live reading of a device in the artwork. */
export function Callout({ value, label, detail, ...line }: CalloutProps) {
  return (
    <CalloutLine {...line}>
      <span className={`flex min-h-11 flex-col px-1.5 ${placements[line.placement].text}`}>
        <span className="block text-label text-ink/70 @2xl:text-detail">{label}</span>
        <span className="block text-detail tabular-nums @2xl:text-row">{value}</span>
        {detail && <span className="block text-label text-ink/70">{detail}</span>}
      </span>
    </CalloutLine>
  );
}
