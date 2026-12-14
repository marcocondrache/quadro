"use client";

import { SignOutIcon } from "@phosphor-icons/react";
import { lazy, Suspense, useState } from "react";
import { IconButton } from "@/components/icon-button";
import { signOut } from "@/lib/hass/auth";
import { useConnection } from "@/lib/hass/hooks";

const ConfirmDialog = lazy(() => import("@/components/confirm-dialog"));

export function SignOutButton() {
  const connection = useConnection();
  const [asking, setAsking] = useState(false);

  async function confirm() {
    const { auth } = connection.options;
    if (auth) {
      await signOut(auth);
    }
    // A fresh page drops every store of the session along with the connection.
    location.reload();
  }

  return (
    <>
      <IconButton aria-label="Esci" onClick={() => setAsking(true)} className="-mr-2.5">
        <SignOutIcon className="size-6" aria-hidden="true" />
      </IconButton>
      {asking && (
        <Suspense>
          <ConfirmDialog
            question="Uscire da Quadro?"
            description="Per tornare dovrai accedere di nuovo a Home Assistant."
            action="Esci"
            onConfirm={() => void confirm()}
            onClosed={() => setAsking(false)}
          />
        </Suspense>
      )}
    </>
  );
}
