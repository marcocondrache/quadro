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

## Panel

`mise run build` writes the panel module to `dist/` (`nido.js` plus its chunks).
Serve that folder anywhere Home Assistant can reach and register the panel:

```yaml
panel_custom:
  - name: nido-panel
    url_path: nido
    sidebar_title: Nido
    sidebar_icon: mdi:home-variant
    module_url: /local/nido/nido.js
    embed_iframe: true
```

The panel runs in an iframe so Home Assistant's styles and element registry
stay out of the way. Home Assistant owns the URL: in-app navigation goes through
its router, and the panel follows the `route` it receives back.
