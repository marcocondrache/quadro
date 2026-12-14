import { lazy, Suspense } from "react";
import { signOut } from "@/lib/hass/auth";
import { useConnection } from "@/lib/hass/hooks";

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
        question="Uscire da Quadro?"
        description="Per tornare dovrai accedere di nuovo a Home Assistant."
        action="Esci"
        onConfirm={() => void confirm()}
        onClosed={onClosed}
      />
    </Suspense>
  );
}
