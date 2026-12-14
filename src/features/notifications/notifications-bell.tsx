import { BellIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { IconButton } from "@/components/icon-button";
import { t } from "@/lib/i18n";
import { usePersistentNotifications } from "./persistent-notifications";
import { useHasUnavailableEntities } from "./unavailable-entities";
import { pushTransition } from "@/layout/page-transition";

/** Opens "Notifications", with a dot while anything is listed there. */
export function NotificationsBell() {
  const notifications = usePersistentNotifications();
  const silent = useHasUnavailableEntities();
  const listed = silent || (notifications?.length ?? 0) > 0;

  return (
    <IconButton
      render={<Link href="/notifications" transitionTypes={pushTransition} />}
      aria-label={
        listed
          ? t({ en: "Notifications, unread", it: "Avvisi, da leggere" })
          : t({ en: "Notifications", it: "Avvisi" })
      }
      className="relative -mr-2.5"
    >
      <BellIcon className="size-6" aria-hidden="true" />
      {listed && (
        <span
          className="absolute top-2.5 right-2.5 size-2 rounded-full bg-danger"
          aria-hidden="true"
        />
      )}
    </IconButton>
  );
}
