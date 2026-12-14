"use client";

import { Button } from "@ui-sdk/react/button";
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { type FormEvent, useState } from "react";
import { lastHassUrl, signIn, type SignInProblem } from "@/lib/hass/auth";
import { t } from "@/lib/i18n";

function problemMessage(problem: SignInProblem): string {
  switch (problem) {
    case "expired":
      return t({
        en: "Your sign-in has expired. Sign in again.",
        it: "L'accesso è scaduto. Accedi di nuovo.",
      });
    case "insecure":
      return t({
        en: "Quadro is on https, so Home Assistant must be too.",
        it: "Quadro è su https, quindi anche Home Assistant deve esserlo.",
      });
    case "failed":
      return t({
        en: `Home Assistant didn't complete the sign-in. Check that ${location.origin} is among the cors_allowed_origins of its configuration.`,
        it: `Home Assistant non ha completato l'accesso. Controlla che ${location.origin} sia tra i cors_allowed_origins della sua configurazione.`,
      });
  }
}

/** The origin of the address typed, with https when it has no scheme. */
function parseHassUrl(text: string): URL | undefined {
  const trimmed = text.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return URL.canParse(withScheme) ? new URL(withScheme) : undefined;
}

// A page on https can't open an http websocket, except to the machine itself.
function isInsecure(url: URL): boolean {
  return location.protocol === "https:" && url.protocol === "http:" && url.hostname !== "localhost";
}

export function SignIn({
  problem,
  configuredUrl,
}: {
  problem?: SignInProblem;
  /** The address the deployment signs in to, which then isn't asked for. */
  configuredUrl?: string;
}) {
  const [address, setAddress] = useState(lastHassUrl);
  const [error, setError] = useState<string>();
  const [leaving, setLeaving] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = parseHassUrl(configuredUrl ?? address);

    if (!url) {
      setError(
        t({
          en: "Enter an address like https://homeassistant.local:8123.",
          it: "Scrivi un indirizzo come https://homeassistant.local:8123.",
        }),
      );
    } else if (isInsecure(url)) {
      setError(problemMessage("insecure"));
    } else {
      setLeaving(true);
      void signIn(url.origin);
    }
  }

  return (
    <section className="mx-auto max-w-sm px-7 pt-16 pb-10">
      <h1 className="text-title">
        {t({ en: "Sign in to Home Assistant", it: "Accedi a Home Assistant" })}
      </h1>
      <p className="mt-2 text-detail text-ink/60">
        {t({
          en: "Quadro reads and controls the house with your Home Assistant account.",
          it: "Quadro legge e comanda la casa con il tuo account di Home Assistant.",
        })}
      </p>
      {problem && (
        <p role="alert" className="mt-6 text-detail text-danger">
          {problemMessage(problem)}
        </p>
      )}
      <form onSubmit={submit} className="mt-8 flex flex-col gap-6">
        {configuredUrl ? (
          <div className="flex flex-col gap-2">
            <p className="text-detail text-ink/70">
              {t({ en: "Home Assistant address", it: "Indirizzo di Home Assistant" })}
            </p>
            <p className="text-row break-all">{configuredUrl}</p>
            {error && (
              <p role="alert" className="text-detail text-danger">
                {error}
              </p>
            )}
          </div>
        ) : (
          <Field name="hass-url" invalid={error ? true : undefined} className="gap-2">
            <FieldLabel className="text-detail text-ink/70">
              {t({ en: "Home Assistant address", it: "Indirizzo di Home Assistant" })}
            </FieldLabel>
            <Input
              required
              value={address}
              placeholder="https://homeassistant.local:8123"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              onValueChange={(value) => {
                setAddress(value);
                setError(undefined);
              }}
              className="h-12 px-4 text-row"
            />
            <FieldError match="valueMissing">
              {t({
                en: "Enter the address of Home Assistant.",
                it: "Scrivi l'indirizzo di Home Assistant.",
              })}
            </FieldError>
            {error && <FieldError match>{error}</FieldError>}
          </Field>
        )}
        <Button type="submit" data-variant="solid" disabled={leaving} className="h-12">
          {leaving
            ? t({ en: "Opening Home Assistant…", it: "Apro Home Assistant…" })
            : t({ en: "Continue", it: "Continua" })}
        </Button>
      </form>
    </section>
  );
}
