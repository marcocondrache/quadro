# quadro

A home control panel for Home Assistant, written in React with Next.js. It is
a web app of its own, which reads and controls the house over Home Assistant's
websocket API.

In Italian a quadro is both a painting and an electrical panel. This one is
both: a picture of the house that also controls it.

It speaks English and Italian, following the language of the browser, and
falls back to English for any other.

## Sign in

quadro signs in with Home Assistant's own login page: it asks for the address of
Home Assistant, sends you there, and keeps the tokens it gets back on the
device, refreshing them as they expire. Nothing about the house is in the build.

The websocket works from any origin, but the tokens come from a request that
Home Assistant only answers for the origins it allows. Add quadro's, and the dev
server's, to `configuration.yaml`:

```yaml
http:
  cors_allowed_origins:
    - https://nido.labx.sh
    - http://localhost:3000
```

## Install

quadro is an app of its own on phones and tablets: add it to the home screen
and it opens full screen, with its own icon, around the notch and the home
indicator. A service worker keeps the pages on the device, so it opens at once,
and on the home network even when the internet is down. The house itself always
comes live from Home Assistant: after five minutes in the background quadro
closes the websocket, and opens it again, with every entity afresh, when it
comes back. While Home Assistant can't be reached, a line at the bottom says so.

## Development

```sh
mise run dev
```

The dev server signs in the same way, at http://localhost:3000.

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
the grid came from and went, today, over the last 7 or 30 days, or month by month
over this year. It reads the recorder's statistics of the sensors in the Energy
dashboard: the powers draw the curves of the day, and the energy counters give
the totals and the daily and monthly bars.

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

## Settings

Each feature reads its entities from a settings file. Fill these in for the
house; what is left empty is left out of the pages:

- `src/features/media/media-settings.ts`: the TVs and speakers, the apps that
  play on each, their remotes and Spotify's names for them, and the favorites.
  While it lists no players, every `media_player` is a player of its own.
- `src/features/cleaning/cleaning-settings.ts`: the entities of the robot, as the
  [Dreame integration](https://github.com/Tasshack/dreame-vacuum) names them, with
  the names of its floors, rooms, programs and errors. The rooms themselves come
  from the robot's map, with a camera for the saved map of each floor. The plan
  always shows, but its doors and the way the robot went are read over HTTP, so
  they need quadro's origin in `cors_allowed_origins`.
- `src/features/schedules/schedules-settings.ts`: the automations of "Schedules",
  by subject. While none is listed, the page shows every automation.

Two parts of the energy page come from Home Assistant's Energy dashboard rather
than from quadro: "Cost and savings" appears once a grid price is set on the
grid, and "Forecast" and Weather's "Sun" once a solar forecast is set on the panels.

## Deployment

`mise run build` exports the app as static files to `out/`: one HTML file per
page, and the scripts, styles and images under `/_next/static`. Releases deploy them
to Cloudflare, as `wrangler.jsonc` says, and publish `ghcr.io/marcocondrache/quadro`:
nginx serving the same files on port 8080. Everything under
`/_next/static` is content-hashed and cached for good; the pages are revalidated
on every load, so a new release shows up on the next one. An app left open on
the home screen looks for a release whenever it comes back to the front, and
reloads into it the next time it goes to the background.

To sign everyone in to one Home Assistant, mount a `config.json` with its address
next to the pages. Quadro then never asks for an address: it opens the login of that
Home Assistant directly, and sets aside a sign-in saved for another one:

```json
{ "hassUrl": "https://homeassistant.example.com" }
```

```sh
docker run -p 8080:8080 \
  -v ./config.json:/usr/share/nginx/html/config.json:ro \
  ghcr.io/marcocondrache/quadro
```

On Cloudflare the same file comes from the `HASS_URL` variable of the repository.
The deployment needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets,
and a token that can edit Workers and the routes of the domain.
