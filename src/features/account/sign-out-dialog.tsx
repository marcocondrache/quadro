import { lazy, Suspense } from "react";
import { signOut } from "@/lib/hass/auth";
import { useConnection } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";

const ConfirmDialog = lazy(() => import("@/components/confirm-dialog"));

/** Asks before signing out of this device. Open as long as it is mounted. */
export function SignOutDialog({ onClosed }: { onClosed: () => void }) {
  const connection = useConnection();

  async function confirm() {
    const { auth } = connection.options;
    if (auth) {
      await signOut(auth);
    }
    // A fresh page drops every store of the session along with the connection.
    location.reload();
  }

  return (
    <Suspense>
      <ConfirmDialog
        question={t({ en: "Sign out of Quadro?", it: "Uscire da Quadro?" })}
        description={t({
          en: "To come back, you'll need to sign in to Home Assistant again.",
          it: "Per tornare dovrai accedere di nuovo a Home Assistant.",
        })}
        action={t({ en: "Sign out", it: "Esci" })}
        onConfirm={() => void confirm()}
        onClosed={onClosed}
      />
    </Suspense>
  );
}
