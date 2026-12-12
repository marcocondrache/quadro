import type { NavigateOptions } from "./types";

export function fireEvent(target: EventTarget, type: string, detail?: unknown) {
  target.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

/**
 * Home Assistant owns the URL: with `embed_iframe` the panel runs in an iframe
 * whose own history would add a second entry per navigation, so links go
 * through the main window's navigate and come back as a new `route`.
 */
export function navigateHomeAssistant(path: string, options: NavigateOptions) {
  const host = window.parent.customPanel;
  if (host) {
    host.navigate(path, options);
    return;
  }

  if (options.replace) {
    history.replaceState(null, "", path);
  } else {
    history.pushState(null, "", path);
  }
  fireEvent(window, "location-changed", options);
}
