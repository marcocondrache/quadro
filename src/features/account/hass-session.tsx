"use client";

import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type Auth, ERR_INVALID_AUTH } from "home-assistant-js-websocket";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import {
  configuredHassUrl,
  forgetSignIn,
  isBackFromLogin,
  isInsecure,
  restoreAuth,
  signIn,
  type SignInProblem,
  signInProblem,
} from "@/lib/hass/auth";
import { connectHass } from "@/lib/hass/connect";
import { HassProvider } from "@/lib/hass/context";
import { createQueryClient } from "@/lib/hass/queries";
import type { HassStore } from "@/lib/hass/store";
import { locale } from "@/lib/i18n";
import { SignIn } from "./sign-in";
import { Unreachable } from "./unreachable";

type Session =
  | { status: "signed-out"; problem?: SignInProblem; configuredUrl?: string }
  | { status: "leaving" }
  | { status: "unreachable"; hassUrl: string; configuredUrl?: string }
  | { status: "connected"; store: HassStore; queryClient: QueryClient; configuredUrl?: string };

/** Asks to sign in, or leaves at once for the login page of the configured address. */
function signedOut(configuredUrl?: string, problem?: SignInProblem): Session {
  if (!configuredUrl) {
    return { status: "signed-out", problem };
  }
  if (isInsecure(configuredUrl)) {
    return { status: "signed-out", problem: "insecure", configuredUrl };
  }
  // The login page may send back at once, so leaving again on a problem could loop.
  if (isBackFromLogin()) {
    return { status: "signed-out", problem, configuredUrl };
  }
  void signIn(configuredUrl);
  return { status: "leaving" };
}

async function openSession(): Promise<Session> {
  const configuredUrl = await configuredHassUrl();

  let auth: Auth;
  try {
    auth = await restoreAuth(configuredUrl);
  } catch (error) {
    return signedOut(configuredUrl, signInProblem(error));
  }

  try {
    const store = await connectHass(auth);
    const queryClient = createQueryClient(store.getState().connection);
    return { status: "connected", store, queryClient, configuredUrl };
  } catch (error) {
    if (error === ERR_INVALID_AUTH) {
      forgetSignIn();
      return signedOut(configuredUrl, "expired");
    }
    return { status: "unreachable", hassUrl: auth.data.hassUrl, configuredUrl };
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
      if (isBackFromLogin()) {
        router.replace(location.pathname);
      }
    });
  }, [router]);

  const connection =
    session?.status === "connected" ? session.store.getState().connection : undefined;
  const configuredUrl = session?.status === "connected" ? session.configuredUrl : undefined;
  useEffect(() => {
    if (!connection) {
      return;
    }

    // Fired when a reconnection finds the sign-in revoked or expired.
    const signOutExpired = (_: unknown, error: unknown) => {
      if (error === ERR_INVALID_AUTH) {
        forgetSignIn();
        setSession(signedOut(configuredUrl, "expired"));
      }
    };
    connection.addEventListener("reconnect-error", signOutExpired);
    return () => connection.removeEventListener("reconnect-error", signOutExpired);
  }, [connection, configuredUrl]);

  switch (session?.status) {
    case undefined:
    case "leaving":
      return null;
    case "signed-out":
      return <SignIn problem={session.problem} configuredUrl={session.configuredUrl} />;
    case "unreachable":
      return <Unreachable hassUrl={session.hassUrl} canChangeAddress={!session.configuredUrl} />;
    case "connected":
      return (
        <HassProvider value={session.store}>
          <QueryClientProvider client={session.queryClient}>{children}</QueryClientProvider>
        </HassProvider>
      );
  }
}
