import type {
  Connection,
  HassEntities,
  HassServiceTarget,
  HassUser,
} from "home-assistant-js-websocket";

/** The part of the frontend's `hass` object that nido reads. */
export interface HomeAssistant {
  connection: Connection;
  states: HassEntities;
  user?: HassUser;
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: HassServiceTarget,
  ): Promise<unknown>;
}

export interface PanelInfo<Config = Record<string, unknown>> {
  url_path: string;
  title: string | null;
  config: Config;
}

/** The frontend's route for this panel: `prefix` is `/<url_path>`, `path` the rest. */
export interface PanelRoute {
  prefix: string;
  path: string;
}

export interface NavigateOptions {
  replace?: boolean;
}

declare global {
  interface Window {
    /** Set on the main window while an `embed_iframe` panel is mounted. */
    customPanel?: HTMLElement & {
      navigate(path: string, options?: NavigateOptions): void;
    };
  }
}
