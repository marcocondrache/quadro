import { t } from "@/lib/i18n";
import { NotificationRow } from "./notification-row";
import { usePersistentNotifications } from "./persistent-notifications";
import { useUnavailableEntities } from "./unavailable-entities";
import { UnavailableList } from "./unavailable-list";
import { useNow } from "@/lib/clock";

/** What "Notifications" lists: the notifications of Home Assistant, then what doesn't answer. */
export function NotificationsList() {
  const notifications = usePersistentNotifications();
  const unavailable = useUnavailableEntities();
  const now = useNow();
  const nothing = notifications?.length === 0 && unavailable.length === 0;

  return (
    <div className="mt-6 flex flex-col gap-8 md:max-w-4xl">
      {notifications && notifications.length > 0 && (
        <ul aria-label={t({ en: "Home Assistant notifications", it: "Notifiche" })}>
          {notifications.map((notification) => (
            <li key={notification.notification_id}>
              <NotificationRow notification={notification} now={now} />
            </li>
          ))}
        </ul>
      )}
      {unavailable.length > 0 && <UnavailableList entities={unavailable} now={now} />}
      {nothing && (
        <p className="text-center text-detail text-ink/60">
          {t({ en: "No notifications", it: "Nessun avviso" })}
        </p>
      )}
    </div>
  );
}
