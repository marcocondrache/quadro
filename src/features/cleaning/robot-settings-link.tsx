import { GearIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { IconButton } from "@/components/icon-button";
import { pushTransition } from "@/layout/page-transition";
import { t } from "@/lib/i18n";

export function RobotSettingsLink() {
  return (
    <IconButton
      render={<Link href="/cleaning/settings" transitionTypes={pushTransition} />}
      aria-label={t({ en: "Robot settings", it: "Impostazioni del robot" })}
      className="-mr-2.5"
    >
      <GearIcon weight="fill" className="size-6" aria-hidden="true" />
    </IconButton>
  );
}
