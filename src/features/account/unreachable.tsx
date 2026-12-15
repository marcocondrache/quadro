"use client";

import { Button } from "@ui-sdk/react/button";
import { forgetSignIn } from "@/lib/hass/auth";
import { t } from "@/lib/i18n";

/** Keeps the sign-in: Home Assistant may only be restarting, or the phone offline. */
export function Unreachable({
  hassUrl,
  canChangeAddress,
}: {
  hassUrl: string;
  /** False when the deployment chooses the address. */
  canChangeAddress: boolean;
}) {
  function signInElsewhere() {
    forgetSignIn();
    location.reload();
  }

  return (
    <section className="mx-auto max-w-sm px-7 pt-16 pb-10">
      <h1 className="text-title">
        {t({ en: "Home Assistant isn't responding", it: "Home Assistant non risponde" })}
      </h1>
      <p className="mt-2 text-detail text-ink/60">
        {t({
          en: `Can't reach ${hassUrl}. Check the connection and try again.`,
          it: `Non riesco a raggiungere ${hassUrl}. Controlla la connessione e riprova.`,
        })}
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <Button data-variant="solid" onClick={() => location.reload()} className="h-12">
          {t({ en: "Try again", it: "Riprova" })}
        </Button>
        {canChangeAddress && (
          <Button
            onClick={signInElsewhere}
            className="h-12 border-2 border-line bg-transparent hover:bg-raised"
          >
            {t({ en: "Sign in with another address", it: "Accedi con un altro indirizzo" })}
          </Button>
        )}
      </div>
    </section>
  );
}
