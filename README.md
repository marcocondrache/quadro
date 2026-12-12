# nido

A home control panel for Home Assistant, written in React. It runs inside
Home Assistant as a custom panel, so it uses Home Assistant's login, more-info
dialogs and the companion app, and can also run standalone during development.

## Development

```sh
cp .env.example .env.local   # set VITE_HASS_TOKEN to a long-lived access token
mise run dev
```

The dev server connects to Home Assistant directly over the websocket API.
More-info dialogs and the sidebar toggle only work inside Home Assistant.

## Deployment

Releases publish `ghcr.io/marcocondrache/nido`: nginx serving the build on
port 8080. `nido.js` is a small loader that fetches `boot.js` under a fresh URL
on every load, and everything else is content-hashed, so a new release shows up
on the next page load without restarting Home Assistant, even if a proxy caches
`nido.js`. Everything is served with CORS, because Home
Assistant loads the module from its own origin.

Register the panel once in Home Assistant's `configuration.yaml`:

```yaml
panel_custom:
  - name: nido-panel
    url_path: nido
    sidebar_title: Nido
    sidebar_icon: mdi:home-variant
    module_url: https://nido.labx.sh/nido.js
    embed_iframe: true
    trust_external_script: true
```

The panel runs in an iframe so Home Assistant's styles and element registry
stay out of the way. Home Assistant owns the URL: in-app navigation goes through
its router, and the panel follows the `route` it receives back.
