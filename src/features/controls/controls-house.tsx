import layout from "@/assets/controls-house.json";
import dayHouse from "@/assets/controls-house-day.webp";
import nightHouse from "@/assets/controls-house-night.webp";
import { CalloutButton, CalloutLine } from "@/features/house/callout";
import { HouseScene } from "@/features/house/house-scene";
import { t } from "@/lib/i18n";
import { GateDialog } from "./gate-dialog";
import { commandLabels, useGate, type Gate, type GateName } from "./gates";

const callouts = {
  pedestrian: {
    label: t({ en: "Pedestrian gate", it: "Cancelletto" }),
    action: t({ en: "Open", it: "Apri" }),
    placement: "below-left",
  },
  driveway: {
    label: t({ en: "Driveway gate", it: "Cancello" }),
    action: t({ en: "Operate", it: "Aziona" }),
    placement: "below-right",
  },
} as const;

/** The house from the street, with the gates to open where `controls-house.json` says. */
export function ControlsHouse() {
  const pedestrian = useGate("pedestrian");
  const driveway = useGate("driveway");

  return (
    <HouseScene
      dayImage={dayHouse.src}
      nightImage={nightHouse.src}
      width={layout.width}
      height={layout.height}
      lines={
        <>
          {pedestrian.command === "sent" && <GateGlow name="pedestrian" />}
          {driveway.command === "sent" && <GateGlow name="driveway" />}
        </>
      }
    >
      <GateCallout name="pedestrian" gate={pedestrian} />
      <GateCallout name="driveway" gate={driveway} />
    </HouseScene>
  );
}

function GateGlow({ name }: { name: GateName }) {
  return (
    <polygon
      points={layout.gates[name].outline.join(" ")}
      className="animate-pulse fill-ink/50 drop-shadow-[0_0_24px_var(--color-ink)] motion-reduce:animate-none"
    />
  );
}

function GateCallout({ name, gate }: { name: GateName; gate: Gate }) {
  const { label, action, placement } = callouts[name];

  return (
    <CalloutLine point={layout.gates[name].foot} artwork={layout} placement={placement}>
      <GateDialog name={name} gate={gate}>
        {(ask) => (
          <CalloutButton placement={placement} disabled={!gate.available} onClick={ask}>
            <span className="block text-detail md:text-row" aria-live="polite">
              {commandLabels[gate.command] ?? action}
            </span>
            {/* Read after the action, so the button is named like a command. */}
            <span className="order-first block text-label text-ink/70 md:text-detail">{label}</span>
          </CalloutButton>
        )}
      </GateDialog>
    </CalloutLine>
  );
}
