import { createMemoryHistory } from "@tanstack/react-router";
import { createRoot, type Root } from "react-dom/client";
import { App } from "./app";
import { HassStore, type HassActions } from "./hass/store";
import type { HomeAssistant, NavigateOptions, PanelInfo, PanelRoute } from "./hass/types";
import styles from "./index.css?inline";
import { createAppRouter, type AppRouter } from "./router";

function fire(target: EventTarget, type: string, detail?: unknown) {
  target.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

/**
 * Home Assistant owns the URL: with `embed_iframe` the panel runs in an iframe
 * whose own history would add a second entry per navigation, so links go
 * through the main window's navigate and come back as a new `route`.
 */
function navigateHomeAssistant(path: string, options: NavigateOptions) {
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
  fire(window, "location-changed", options);
}

class NidoPanel extends HTMLElement {
  #hass: HomeAssistant | undefined;
  #store: HassStore | undefined;
  #panel: PanelInfo | undefined;
  #narrow = false;
  #path = "/";
  #router: AppRouter | undefined;
  #root: Root | undefined;

  readonly #actions: HassActions = {
    callService: (domain, service, data, target) => {
      if (!this.#hass) {
        return Promise.reject(new Error("Home Assistant is not connected yet"));
      }
      return this.#hass.callService(domain, service, data, target);
    },
    // Only hass-toggle-menu is forwarded out of the iframe, so more-info goes
    // straight to the host element in the main window.
    openMoreInfo: (entityId) =>
      fire(window.parent.customPanel ?? this, "hass-more-info", { entityId }),
    toggleMenu: () => fire(this, "hass-toggle-menu"),
  };

  constructor() {
    super();

    // The entry loads this class lazily, so Home Assistant may create the
    // element and set its properties before it is defined. Those values land
    // as own properties that shadow the setters; replay them through the setters.
    for (const key of ["panel", "hass", "narrow", "route"] as const) {
      if (Object.hasOwn(this, key)) {
        const value: unknown = Reflect.get(this, key);
        Reflect.deleteProperty(this, key);
        Reflect.set(this, key, value);
      }
    }
  }

  set hass(hass: HomeAssistant) {
    this.#hass = hass;
    this.#store ??= new HassStore(hass.connection, this.#actions);
    this.#store.update({ states: hass.states, user: hass.user, narrow: this.#narrow });
  }

  set narrow(narrow: boolean) {
    this.#narrow = narrow;
    this.#store?.update({ narrow });
  }

  set panel(panel: PanelInfo) {
    this.#panel = panel;
  }

  set route(route: PanelRoute) {
    this.#path = route.prefix + route.path;

    const history = this.#router?.history;
    if (history && history.location.pathname !== this.#path) {
      history.replace(this.#path);
    }
  }

  connectedCallback() {
    if (!this.#store || !this.#panel) {
      return;
    }

    this.#injectStyles();

    const history = createMemoryHistory({ initialEntries: [this.#path] });
    history.subscribe(({ location, action }) => {
      // Back and forward come from Home Assistant as a route change, which
      // replaces the entry; only navigations started in the app go out.
      if (action.type !== "PUSH" && action.type !== "REPLACE") {
        return;
      }
      if (location.href === this.#path) {
        return;
      }
      this.#path = location.href;
      navigateHomeAssistant(location.href, { replace: action.type === "REPLACE" });
    });

    this.#router = createAppRouter(history, `/${this.#panel.url_path}`);
    this.#root = createRoot(this);
    this.#root.render(<App store={this.#store} router={this.#router} />);
  }

  disconnectedCallback() {
    this.#root?.unmount();
    this.#root = undefined;
    this.#router = undefined;
  }

  #injectStyles() {
    const document = this.ownerDocument;
    if (document.getElementById("nido-styles")) {
      return;
    }

    const style = document.createElement("style");
    style.id = "nido-styles";
    style.textContent = styles;
    document.head.append(style);
  }
}

customElements.define("nido-panel", NidoPanel);
