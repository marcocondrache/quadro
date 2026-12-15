import { XIcon } from "@phosphor-icons/react";
import { useMutation } from "@tanstack/react-query";
import { callService } from "home-assistant-js-websocket";
import { IconButton } from "@/components/icon-button";
import { Leaving, leaveMilliseconds } from "@/components/leaving";
import { formatDay, formatTime } from "@/lib/format";
import { useConnection } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { wait } from "@/lib/wait";
import type { PersistentNotification } from "./persistent-notifications";

interface NotificationRowProps {
  notification: PersistentNotification;
  now: number;
}

export function NotificationRow({ notification, now }: NotificationRowProps) {
  const connection = useConnection();
  const { notification_id: id, title, message, created_at: createdAt } = notification;
  const heading = title || t({ en: "Notification", it: "Notifica" });

  const dismissal = useMutation({
    mutationFn: async () => {
      // The subscription takes the row away as soon as Home Assistant knows, which would cut its exit short.
      await wait(leaveMilliseconds);
      await callService(connection, "persistent_notification", "dismiss", { notification_id: id });
    },
  });

  return (
    <Leaving leaving={dismissal.isPending || dismissal.isSuccess}>
      <div className="flex items-start gap-2 py-3">
        <div className="min-w-0 flex-1 wrap-anywhere">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="m-0 text-subtitle">{heading}</h2>
            <NotificationTime createdAt={createdAt} now={now} />
          </div>
          {message && (
            <p className="mt-1 text-detail whitespace-pre-line text-ink/60">{plainText(message)}</p>
          )}
        </div>
        <IconButton
          aria-label={t({ en: `Dismiss: ${heading}`, it: `Chiudi: ${heading}` })}
          onClick={() => dismissal.mutate()}
          className="-mt-2.5 -mr-2.5"
        >
          <XIcon className="size-5 text-ink-muted" aria-hidden="true" />
        </IconButton>
      </div>
    </Leaving>
  );
}

/** The time of a notification of today, the day of an older one. */
function NotificationTime({ createdAt, now }: { createdAt: string | undefined; now: number }) {
  const created = new Date(createdAt ?? "");
  if (Number.isNaN(created.getTime())) {
    return null;
  }
  const today = created.toDateString() === new Date(now).toDateString();

  return (
    <time dateTime={createdAt} className="shrink-0 text-detail text-ink-muted tabular-nums">
      {today ? formatTime(created.getTime()) : formatDay(created.getTime())}
    </time>
  );
}

/** Drops the Markdown that messages of Home Assistant commonly use: links, bold and code. */
function plainText(markdown: string): string {
  return markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*\*|`/g, "");
}
