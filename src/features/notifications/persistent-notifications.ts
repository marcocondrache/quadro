import { useQuery } from "@tanstack/react-query";
import { useConnection } from "@/lib/hass/hooks";
import { subscribed } from "@/lib/hass/queries";

export interface PersistentNotification {
  notification_id: string;
  title?: string | null;
  /** Markdown. */
  message?: string;
  created_at?: string;
}

interface NotificationsEvent {
  /** "current" carries all of them, the others only those that changed. */
  type: "current" | "added" | "updated" | "removed";
  notifications: Record<string, PersistentNotification>;
}

function applyEvent(
  known: PersistentNotification[],
  { type, notifications }: NotificationsEvent,
): PersistentNotification[] {
  const others =
    type === "current"
      ? []
      : known.filter(({ notification_id: id }) => !Object.hasOwn(notifications, id));
  const changed = type === "removed" ? [] : Object.values(notifications);
  return [...others, ...changed].sort((a, b) =>
    (b.created_at ?? "").localeCompare(a.created_at ?? ""),
  );
}

/**
 * The persistent notifications, newest first. Undefined until Home Assistant answers, and
 * when it won't. All callers share one subscription.
 */
export function usePersistentNotifications(): PersistentNotification[] | undefined {
  const connection = useConnection();
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: subscribed<NotificationsEvent, PersistentNotification[]>(
      connection,
      { type: "persistent_notification/subscribe" },
      [],
      applyEvent,
    ),
  });
  return data;
}
