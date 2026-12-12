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

### Artwork

The energy view draws live cables and readings over a render of a generic house.
`artwork/energy_house.py` builds it with Blender and writes a day and a night
image to `src/assets/`, and a JSON file with where the cables and devices are in
them. With Blender installed:

```sh
mise run artwork
```

The sensors come from the configuration of Home Assistant's Energy dashboard.
The sky, the sun and the moon follow `sun.sun`. The clouds, rain, snow and fog
follow the weather entity, and `mise run artwork:weather` draws their textures.

### Energy

The energy page shows where the energy of the sun, the house, the batteries and
the grid came from and went, today or over the last 7 or 30 days. It reads the
recorder's statistics of the sensors in the Energy dashboard: the powers draw the
curves of the day, and the energy counters give the totals and the daily bars.

The counters don't say which source fed what, so the page works it out for each
hour as the Energy dashboard does: what is exported or stored comes from the sun
first, and the house gets the rest. The consumption of the house is that balance,
so it includes the losses of the inverter.

### Heating

The heating view draws the underfloor loop, the heat pump and its outdoor unit
over a second render, made by `mise run artwork:heating`. The entities and the
assumptions are in `src/features/heating/heating-settings.ts`:

- The outdoor unit runs when its circuit takes more than `compressorWatts`. The
  heat goes to the floor when a thermostat asks for it, and to the hot water
  tank otherwise or during `tankHours`.
- While the outdoor unit rests and a thermostat asks for heat, the indoor unit
  keeps moving the water in the floor.
- No sensor measures the water in the floor. Its temperature is the one the
  heat pump's weather curve asks for: `base + slope * (base - outside)`, up to
  `maximum`. Copy the values from the heat pump's menu.

### Controls

The controls view draws the two gates of the intercom over a third render, made
by `mise run artwork:controls`. The entities are in
`src/features/controls/controls-settings.ts`.

Both gates ask for a confirmation first. No sensor says whether they are open,
so the view only shows that the command was sent.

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
