import {
  type Auth,
  type AuthData,
  ERR_HASS_HOST_REQUIRED,
  ERR_INVALID_HTTPS_TO_HTTP,
  getAuth,
} from "home-assistant-js-websocket";

const tokensKey = "quadro:hass-tokens";
const hassUrlKey = "quadro:hass-url";

export type SignInProblem = "expired" | "failed" | "insecure";

function saveTokens(tokens: AuthData | null) {
  if (tokens) {
    localStorage.setItem(tokensKey, JSON.stringify(tokens));
  } else {
    localStorage.removeItem(tokensKey);
  }
}

function savedTokens(): AuthData | null {
  const saved = localStorage.getItem(tokensKey);
  return saved === null ? null : (JSON.parse(saved) as AuthData);
}

/**
 * The sign-in saved on this device, or the one Home Assistant's login page
 * just sent back. Rejects with ERR_HASS_HOST_REQUIRED when there is neither,
 * or when the one saved is for another address than `configuredUrl`.
 */
export function restoreAuth(configuredUrl?: string): Promise<Auth> {
  const loadTokens = async () => {
    const tokens = savedTokens();
    return configuredUrl && tokens?.hassUrl !== configuredUrl ? null : tokens;
  };
  return getAuth({ loadTokens, saveTokens });
}

/**
 * The address of Home Assistant in `/config.json`, as `{ "hassUrl": "…" }`.
 * A deployment with the file signs everyone in there, without asking.
 */
export async function configuredHassUrl(): Promise<string | undefined> {
  const response = await fetch("/config.json").catch(() => undefined);
  if (!response?.ok) {
    return undefined;
  }

  const { hassUrl } = (await response.json().catch(() => ({}))) as { hassUrl?: unknown };
  if (typeof hassUrl !== "string" || !URL.canParse(hassUrl)) {
    console.error("config.json has no valid hassUrl, so the sign-in asks for one");
    return undefined;
  }
  return new URL(hassUrl).origin;
}

// A page on https can't open an http websocket, except to the machine itself.
export function isInsecure(hassUrl: string): boolean {
  const { protocol, hostname } = new URL(hassUrl);
  return location.protocol === "https:" && protocol === "http:" && hostname !== "localhost";
}

/** Whether Home Assistant's login page just sent the browser back here. */
export function isBackFromLogin(): boolean {
  return new URLSearchParams(location.search).has("auth_callback");
}

/** Leaves for Home Assistant's login page, which comes back to this page. */
export async function signIn(hassUrl: string): Promise<void> {
  localStorage.setItem(hassUrlKey, hassUrl);
  await getAuth({ hassUrl, saveTokens });
}

export async function signOut(auth: Auth): Promise<void> {
  // Signed out on this device even when Home Assistant can't be told.
  await auth.revoke().catch(() => undefined);
  forgetSignIn();
}

/** For tokens Home Assistant no longer accepts, or can't be asked to revoke. */
export function forgetSignIn() {
  saveTokens(null);
}

/** The address of the last sign-in, kept after signing out to fill the form again. */
export function lastHassUrl(): string {
  return localStorage.getItem(hassUrlKey) ?? "";
}

/** Why `restoreAuth` failed, or undefined when nobody signed in yet. */
export function signInProblem(error: unknown): SignInProblem | undefined {
  switch (error) {
    case ERR_HASS_HOST_REQUIRED:
      return undefined;
    case ERR_INVALID_HTTPS_TO_HTTP:
      return "insecure";
    default:
      return "failed";
  }
}
