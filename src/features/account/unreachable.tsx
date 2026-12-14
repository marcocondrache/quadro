"use client";

import { Button } from "@ui-sdk/react/button";
import { forgetSignIn } from "@/lib/hass/auth";

/** Keeps the sign-in: Home Assistant may only be restarting, or the phone offline. */
export function Unreachable({ hassUrl }: { hassUrl: string }) {
  function signInElsewhere() {
    forgetSignIn();
    location.reload();
  }

  return (
    <section className="mx-auto max-w-sm px-7 pt-16 pb-10">
      <h1 className="text-title">Home Assistant non risponde</h1>
      <p className="mt-2 text-detail text-ink/60">
        Non riesco a raggiungere {hassUrl}. Controlla la connessione e riprova.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <Button data-variant="solid" onClick={() => location.reload()} className="h-12 rounded-xl">
          Riprova
        </Button>
        <Button
          onClick={signInElsewhere}
          className="h-12 rounded-xl border-0 bg-transparent hover:bg-raised"
        >
          Accedi con un altro indirizzo
        </Button>
      </div>
    </section>
  );
}
