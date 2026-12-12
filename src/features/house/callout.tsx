import { Button } from "@ui-sdk/react/button";
import { useHassActions } from "@/lib/hass/hooks";

/** Above or below the artwork, and on which side of its line the text goes. */
const placements = {
  "above-right": {
    line: "top-[3%] bottom-(--device-bottom) items-start border-l pl-1.5",
    text: "justify-start text-left",
  },
  "below-right": {
    line: "top-(--device-top) min-h-[calc(97%-var(--device-top))] items-end border-l pl-1.5",
    text: "justify-end text-left",
  },
  "below-left": {
    line: "top-(--device-top) min-h-[calc(97%-var(--device-top))] -translate-x-full items-end border-r pr-1.5",
    text: "justify-end text-right",
  },
};

interface CalloutProps {
  /** What the line points at, in the pixels of the artwork. */
  point: number[];
  artwork: { width: number; height: number };
  placement: keyof typeof placements;
  value: string;
  label: string;
  detail?: string;
  /** Opened on tap. */
  entityId: string;
}

/** A live reading at the end of a thin line that points at its device in the artwork. */
export function Callout(props: CalloutProps) {
  const { point, artwork, placement, value, label, detail, entityId } = props;
  const { openMoreInfo } = useHassActions();
  const [x, y] = point;
  const { line, text } = placements[placement];
  const position = {
    left: `${(x / artwork.width) * 100}%`,
    "--device-top": `${(y / artwork.height) * 100}%`,
    "--device-bottom": `${(1 - y / artwork.height) * 100}%`,
  };

  return (
    <li className={`absolute flex border-ink/35 whitespace-nowrap ${line}`} style={position}>
      <Button
        onClick={() => openMoreInfo(entityId)}
        className={`h-auto min-h-11 min-w-11 flex-col items-stretch gap-0 rounded-md border-0 bg-transparent px-1.5 outline-ink hover:bg-ink/10 ${text}`}
      >
        <span className="block text-label text-ink/70 uppercase">{label}</span>
        <span className="order-first block text-detail tabular-nums md:text-row">{value}</span>
        {detail && <span className="block text-label text-ink/70">{detail}</span>}
      </Button>
    </li>
  );
}
