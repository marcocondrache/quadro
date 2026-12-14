import type { IconProps } from "@phosphor-icons/react";
import { Button, type ButtonProps } from "@ui-sdk/react/button";
import type { ComponentType, ReactNode } from "react";

interface ControlBarProps {
  label: string;
  /** Leaves the texts of the controls to screen readers. */
  iconsOnly?: boolean;
  children: ReactNode;
}

/** A row of `ControlButton`s. */
export function ControlBar({ label, iconsOnly, children }: ControlBarProps) {
  return (
    <div
      role="group"
      aria-label={label}
      data-icons-only={iconsOnly || undefined}
      className="relative -mx-4 my-2 grid auto-cols-fr grid-flow-col gap-1 md:mx-0 md:max-w-4xl"
    >
      {children}
    </div>
  );
}

interface ControlButtonProps extends Omit<ButtonProps, "children" | "className"> {
  icon: ComponentType<Pick<IconProps, "weight" | "className">>;
  label: string;
  detail: string;
  /** Lights up the icon while its device is at work. */
  active?: boolean;
}

export function ControlButton(props: ControlButtonProps) {
  const { icon: ControlIcon, label, detail, active = false, ...button } = props;

  return (
    <Button
      {...button}
      data-active={active || undefined}
      className="group h-auto min-h-14 flex-col justify-start gap-0 rounded-xl border-0 bg-transparent px-1 py-3 whitespace-normal hover:bg-raised/60 in-data-icons-only:justify-center"
    >
      <ControlIcon
        weight="fill"
        className="size-7 text-ink-muted transition-colors group-data-active:text-ink"
        aria-hidden="true"
      />
      <span className="mt-3 block text-detail leading-5 text-ink-muted transition-colors group-data-active:text-ink in-data-icons-only:sr-only">
        {label}
      </span>
      <span className="mt-0.5 block text-label text-ink-muted in-data-icons-only:sr-only">
        {detail}
      </span>
    </Button>
  );
}
