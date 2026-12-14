"use client";

import { type Auth, ERR_INVALID_AUTH } from "home-assistant-js-websocket";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { forgetSignIn, restoreAuth, type SignInProblem, signInProblem } from "@/lib/hass/auth";
import { connectHass } from "@/lib/hass/connect";
import { HassProvider } from "@/lib/hass/context";
import type { HassStore } from "@/lib/hass/store";
import { locale } from "@/lib/i18n";
import { SignIn } from "./sign-in";
import { Unreachable } from "./unreachable";

type Session =
  | { status: "signed-out"; problem?: SignInProblem }
  | { status: "unreachable"; hassUrl: string }
  | { status: "connected"; store: HassStore };

const expired: Session = { status: "signed-out", problem: "expired" };

async function openSession(): Promise<Session> {
  let auth: Auth;
  try {
    auth = await restoreAuth();
  } catch (error) {
    return { status: "signed-out", problem: signInProblem(error) };
  }

  try {
    return { status: "connected", store: await connectHass(auth) };
  } catch (error) {
    if (error === ERR_INVALID_AUTH) {
      forgetSignIn();
      return expired;
    }
    return { status: "unreachable", hassUrl: auth.data.hassUrl };
  }
}

// Strict mode runs effects twice in development, and Home Assistant accepts
// the code its login page sends back only once.
let opening: Promise<Session> | undefined;

/** Renders its children once Home Assistant is connected, and the sign-in until then. */
export function HassSession({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session>();

  // The export is built in English: only the browser knows which language it shows.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, []);

  useEffect(() => {
    opening ??= openSession();
    void opening.then((opened) => {
      setSession(opened);
      if (new URLSearchParams(location.search).has("auth_callback")) {
        router.replace(location.pathname);
      }
    });
  }, [router]);

  const connection = session?.status === "connected" ? session.store.connection : undefined;
  useEffect(() => {
    if (!connection) {
      return;
    }

    // Fired when a reconnection finds the sign-in revoked or expired.
    const signOutExpired = (_: unknown, error: unknown) => {
      if (error === ERR_INVALID_AUTH) {
        forgetSignIn();
        setSession(expired);
      }
    };
    connection.addEventListener("reconnect-error", signOutExpired);
    return () => connection.removeEventListener("reconnect-error", signOutExpired);
  }, [connection]);

  switch (session?.status) {
    case undefined:
      return null;
    case "signed-out":
      return <SignIn problem={session.problem} />;
    case "unreachable":
      return <Unreachable hassUrl={session.hassUrl} />;
    case "connected":
      return <HassProvider value={session.store}>{children}</HassProvider>;
  }
}
