# Menu and pages

What the menu of quadro lists, and what each page it leads to shows. It follows
the Home and vehicle screens of the Tesla app. Screenshots of those screens are
in `.reference/tesla/`, and each section below names the ones it draws on.

The interface is in Italian, so labels are quoted as they appear in it.

## What we take from Tesla

The Tesla app has two home screens built the same way. On **My Home**
(`my-home-e9185aa7.webp`), a title sits over a render with live readings, and a
short list of rows follows: Energy, Charge History, Settings, Support. The
**vehicle** screen (`onboarding-c0a37ffb.webp`, `products-64059d3f.webp`,
`products-09366a54.webp`) has a longer version of the same layout: a title, a
status line, the render, four quick icons, a card that appears only while the car
charges, and then the rows: Controls, Climate, Location, Charging, Set Schedules,
Security & Drivers, and so on.

**The status at the top** is in color and in words. Under the vehicle's name, a
battery glyph and "61%" are green, with a bolt while it charges, and a plain
sentence follows: "2h 15m remaining to charge limit".

**A menu row** has four parts:

- an icon of about 24 px, muted
- a title in the row size
- an optional detail line under the title, in muted text, giving the one fact you
  would open the page to check: "Interior 29°C", "Phone key connected", "Charging
  will start at 11:00 PM…". Rows with nothing worth saying, like Controls, have no
  detail.
- a caret on the right, or an arrow out of a square for a link that leaves the app
  ("Owner's Manual" in `service-863d9293.webp`)

Rows have no dividers between them. A thin line separates groups, as in
`menu-90ffe0cb.webp`.

**A sub-page** has a back caret on the left and a centered title of about 20 px.
At most one action icon sits on the right (history in `settings-14736482.webp`,
tire pressure in `controls-4192225f.webp`). A page about something live has a
status line under the title. If the subject has a physical place, a render
follows. Then come the controls.

**The controls** follow a small set of patterns:

- An on/off setting is a list row with a switch on its right
  (`security-drivers-a4ddf232.webp`).
- A setpoint is a large number between `<` and `>`, with a labelled icon button on
  each side, on a raised panel under the render
  (`changing-climate-control-settings-23528f19.webp`).
- A choice among two or three options is a segmented control
  (`charge-stats-71b09873.webp`).
- An action on the render is a text label placed on the part it acts on, like
  "Open" on the frunk and trunk.
- A card that has actions splits its bottom edge into text buttons ("Stop
  Charging | Unlock Charge Port").
- A tip sits inside a card: a green dot with an "i", a green title ("Charge Tip")
  and muted text.
- An outlined full-width button leads to secondary content ("View Charge
  Sessions" in `energy-1f99eb66.webp`). A filled blue button is used only to
  confirm a form.
- A main reading is a large number with a small, muted unit beside it: "155.0
  kWh".

The capture has no weather or media screens. The Meteo and Media pages below are
built from these same patterns.

## The menu

On phones, the menu is the list under the overview. On wide screens, it is the
column beside every page, with "Panoramica" first so you can get back to the
overview.

The order follows Tesla's vehicle screen, which starts with Controls and Climate:
first the rows you act from, then the rows you read, then the rare ones. A thin
line separates "Impostazioni" from the rest.

| Row             | Icon                    | Detail line                                              | Route            | Today                                    |
| --------------- | ----------------------- | -------------------------------------------------------- | ---------------- | ---------------------------------------- |
| "Comandi"       | `SlidersHorizontalIcon` | "2 luci accese", "1 luce accesa"; none when all are off  | `/comandi`       | exists, with Storico                     |
| "Media"         | `PlayCircleIcon`        | "Blue in Green · Cucina"; none when nothing plays        | `/media`         | exists, players to fill in               |
| "Riscaldamento" | `ThermometerHotIcon`    | "Interno 21,5° · In funzione"                            | `/riscaldamento` | exists, with the zone panel and "Stanze" |
| "Pulizie"       | `BroomIcon`             | "Alla base · 100%", "Pulisce · Soggiorno"                | `/pulizie`       | exists, sensors to fill in               |
| "Energia"       | `LightningIcon`         | "12,4 kWh generati oggi"                                 | `/energia`       | exists, with "Anno", shares and forecast |
| "Meteo"         | `CloudSunIcon`          | "Max 11° · Min 2°"; after 18:00 "Domani pioggia · 9°/3°" | `/meteo`         | exists                                   |
| "Programmi"     | `AlarmIcon`             | "3 attivi"                                               | `/programmi`     | exists, sections to fill in              |
| "Impostazioni"  | `GearIcon`              | none                                                     | `/impostazioni`  | exists, with "La mia casa"               |

Rules for the rows:

- **The detail is one fact, and only when it says something.** "Comandi" stays
  silent when every light is off, and "Media" when nothing plays, as Tesla's
  Controls row always is.
- **"Riscaldamento" shows the inside temperature, not the floor water.** Today
  the detail reads "In funzione · Acqua a 31°". The water temperature is worked
  out from the weather curve, not measured, and it is not what you check before
  you open the page. "Interno" is the current temperature of the first zone in
  `heatingSettings`, and it pairs with the "Esterno" of the heating page's status
  line.
- **"Meteo" doesn't repeat the header.** The overview already gives the weather
  of the moment, so the row gives the day's range, and tomorrow's weather in the
  evening.
- **The rows read the smallest slice of the store they can.** "Programmi" counts
  the automations that are switched on from their states alone. Showing the next
  run there would need each automation's configuration, an extra round trip for
  every row the overview draws. The page fetches those configurations instead.

**The header.** The overview header keeps "Casa". On the right, the sign-out icon
gives way to a bell that opens **Avvisi**. The bell gets a dot when anything is
listed there; Tesla puts its messages icon in the same place. Signing out moves
to **Impostazioni**, the way Tesla keeps account actions off its home screens.

## Pages

### Casa, the overview

Tesla references: `onboarding-c0a37ffb.webp`, `my-home-e9185aa7.webp`.

Today the overview feels thin for four reasons:

- Nothing at the top is in color or in a sentence: "Casa" and the weather sit
  there in grey.
- Everything under the render looks the same at every hour: four grey icons and
  three rows.
- Nothing tells what is happening right now, like music in the kitchen, the
  robot at work, or rain due at six.
- On wide screens the rows move to the side column, so the main column holds
  only the render and the four icons.

The new overview, from top to bottom:

1. **The header.** "Casa" with the bell on the right, then two lines:
   - The status, as on Tesla's vehicle screen. It starts with a battery glyph
     filled to the batteries' level and "78%", both green while the batteries
     charge, with a bolt. After it comes a short phrase about the house: "· Casa
     autonoma" while the grid gives less than 50 W, "· In rete 2,4 kW" while the
     house sells energy, and "· Dalla rete 1,2 kW" otherwise. It reads the same
     entities as the render, so it adds no subscription. Without batteries, the
     glyph and the percentage are left out.
   - The weather, muted: "Poco nuvoloso · 8° · Pioggia dalle 18". The last part
     is the first hour in the next 12 with a 50% or higher chance of rain or
     snow. It is left out when none is expected.
2. **The energy house**: the render with the cables, the live readings and the
   sky. Exists. Tapping a reading opens "Energia" on that node.
3. **The quick controls**: four icons without labels for the pedestrian gate,
   lights off, the blind and the robot. Exists.
4. **"Adesso"**, new: cards that appear only while they matter, the way Tesla's
   charging card appears only while the car is plugged in. Several can show at
   once, always in this order:
   - **Media.** The cover at 48 px with rounded corners, the title, then "Miles
     Davis · Cucina" muted, and a play/pause button on the right. A 2 px progress
     line runs along the card's bottom edge. The card shows the player that
     started last, and tapping it opens "Media" on that player.
   - **Robot.** "Robot" in the row's weight, then "· Pulisce" muted, and a
     metrics line when the integration reports one: "Soggiorno · 12 m² · 18
     min". Split actions sit at the bottom: "Pausa | Torna alla base" while it
     cleans, "Riprendi | Torna alla base" while it is paused. On an error, the
     card says "Robot · Errore", gives the error text, and offers "Torna alla
     base". It is hidden while the robot is docked, idle or returning.
   - **Surplus energy**, a tip in the style of Tesla's "Charge Tip". It has the
     green dot, the green title "Energia in più", and the text "Batterie piene e
     2,4 kW verso la rete: buon momento per lavatrice e lavastoviglie". It
     appears once the batteries are above 95% and more than 1 kW has gone to the
     grid for 10 minutes. It leaves when that falls under 0.5 kW, so it doesn't
     flicker around the threshold.
5. **Phones: the menu rows.** **Wide screens: tiles.** There the rows are already
   in the side column, so the main column uses the space for content: raised
   tiles in two columns, each with its title, a caret, and a link to its page.
   - "Meteo": the temperature large, the condition, and the next 6 hours in a
     small strip.
   - "Oggi": three large numbers, "Prodotta", "Consumata" and "Autosufficienza".
     They come from the day's history that "Energia" already fetches.
   - "Riscaldamento": each zone with its temperature and setpoint, and what the
     heat pump is doing.

### Comandi

Tesla reference: `controls-4192225f.webp`, along with `history-a1ea4590.webp` for
its history page.

1. The back caret, the title "Comandi", and a history icon
   (`ClockCounterClockwiseIcon`) on the right that opens **Storico**.
2. The house behind its gates, with "Cancelletto · Apri" and "Cancello · Aziona"
   on the gates. Each asks for confirmation first. Exists.
3. A labelled action row: "Luci spente", "Veneziana", "Robot", each with its
   state under it. Exists. Tesla's Controls page has the same row (Flash, Honk,
   Start, Vent), with labels, unlike the icons-only row of the home screen.
4. A "Luci" section: one row per light from `controlsSettings.lights`, each with
   a switch. Exists.

**Storico** (`/comandi/storico`) is new. No sensor tells whether a gate is open,
so the only way to know who let someone in is the record of commands. The page
lists the presses of both gate buttons over the last 7 days, read once from
Home Assistant's logbook (`logbook/get_events`), grouped under "Oggi", "Ieri"
and then the date. Each row reads "Cancelletto" with "Aperto da Marco" under it,
and the time on the right, like the rows of `charge-history-2df18314.webp`.
With nothing to list, it says "Nessun comando negli ultimi 7 giorni".

Once the house has more than about eight lights, "Luci" should become a menu row
of its own, with its lights grouped by floor and "2 accese" as its detail.

### Media

Tesla references: `changing-climate-control-settings-23528f19.webp` for the
picture over a panel of controls, and `onboarding-c0a37ffb.webp` for the card.

**Media is grouped by where it plays, not by app.** The living room TV is a
single player whether it shows Plex, Netflix or its own tuner. Spotify shows up
in the room of the speaker it plays on. `mediaSettings` lists the players. Each
has:

- a label ("TV Soggiorno", "Cucina")
- the TV's or the speaker's own `media_player`
- the entities of the apps that can play on it, such as the Plex client or the
  Android TV or Chromecast entity
- its `remote` entity, if it has one

Spotify is a single `media_player` for the account. Its `source` names the
speaker it plays on, and the settings map those names to players.

1. The back caret, the title "Media", and the status line "2 in riproduzione".
2. **The players**: a scrolling row of chips, the ones playing first, each with
   a small equalizer glyph while it plays. The selected chip picks the player
   shown below, and the page opens on the player that started last.
3. **What's playing**, which takes the place of the render. The picture comes
   from `entity_picture`: square for a song's cover, 16:9 for a Plex poster or
   frame. Under it come the title in the subtitle size, then "Miles Davis · Kind
   of Blue" or "Severance · S2 E5", then the app muted ("Spotify", "Plex", from
   `app_name`).
4. **The panel**, raised as on Tesla's climate screen:
   - the progress bar, with the elapsed time on the left and the time left on
     the right
   - previous, play/pause and next, showing only the buttons the player's
     `supported_features` allow
   - a volume slider with the mute button on its left
   - split actions at the bottom: "Sposta su… | Spegni". "Sposta su…" is offered
     only for Spotify, and lists its speakers (`media_player.select_source`).
     "Spegni" turns a TV off and pauses a speaker.
5. **"Telecomando"**, for TVs only: an outlined button that opens a sheet with
   only what the TV's entities support:
   - power
   - "Sorgente", choosing from the TV's `source_list` ("HDMI 1", "Plex",
     "Netflix")
   - the arrow pad, OK, back and home (`remote.send_command`)
   - volume and channel up and down
6. **"Preferiti"**: a scrolling row of square covers listed in the settings, such
   as Spotify playlists, radio stations or Plex libraries. One tap plays it on the
   selected player (`media_player.play_media`).
7. **"Continua a guardare"**, when a TV is selected: the On Deck of the Plex
   server, browsed with `media_player/browse_media`. Its pictures go through
   Home Assistant and need signed paths (`auth/sign_path`).
8. With two or more playing, an outlined button at the bottom: "Metti tutto in
   pausa".

When the selected player is idle, the picture gives way to the player's name and
"Spento" or "In pausa". The panel then keeps only the volume, and "Preferiti"
moves up.

Home Assistant doesn't push the position every second. It sends `media_position`
along with `media_position_updated_at`. The progress bar advances on its own with
a timer, so it is the only thing that renders every second.

### Riscaldamento

Tesla reference: `changing-climate-control-settings-23528f19.webp`.

1. The back caret, the title "Riscaldamento", and the status line "In funzione ·
   Esterno 6°". Exists.
2. The heating house: the floor loop, the indoor unit, the outdoor unit with its
   fan, and their callouts. Exists.
3. **The zone panel**, new. It is the counterpart of Tesla's climate sheet, set
   on a raised surface:
   - a segmented control "Piano terra | Primo piano" above everything else in
     the panel, which picks the zone
   - the line "Interno 21,5° · Esterno 6°" under it
   - the setpoint: `<` "21,0°" `>`, in steps of 0.5°, sent with
     `climate.set_temperature`
   - on the left, a power icon labelled "Acceso" or "Spento" that switches the
     zone between `heat` and `off`
   - on the right, the zone's preset ("Eco", "Assente"…), only if the entity has
     `preset_modes`
   - under the panel, a muted note: "Il pavimento impiega alcune ore a cambiare
     temperatura". Without it, a change that shows no effect for an hour looks
     like a failure.
4. **"Stanze"**, new: one row per thermostat in `heatingSettings.entities.thermostats`,
   with the room, its current temperature on the right, and "Chiede calore" as
   the detail while it opens its circuit. Today these entities only work out
   whether the heat goes to the floor.

The "Zone" list of today becomes the segmented control of the zone panel.

### Pulizie

Tesla references: `onboarding-c0a37ffb.webp` (the charging card),
`service-863d9293.webp`.

1. The back caret, the title "Pulizie", and the status line "Alla base ·
   Batteria 100%".
2. The robot card, the same card as in "Adesso" on the overview, but always
   shown. While the robot is docked, its only action is "Avvia pulizia".
3. "Potenza", a segmented control built from the vacuum's `fan_speed_list` and
   sent with `vacuum.set_fan_speed`. The integration's labels need Italian names
   in the settings.
4. "Stanze", if the integration exposes room segments: one switch per room,
   choosing what "Avvia pulizia" cleans. With none switched on, the robot
   cleans everything.
5. "Manutenzione", if the integration has sensors for them: the life left of the
   main brush, the side brush, the filter and the mop pads, as percentages on the
   right of each row. This follows Tesla's Service page.

The robot's settings go next to `controlsSettings.robot`: the battery sensor (the
vacuum's own `battery_level` attribute is going away in Home Assistant), the rooms
and the consumables. Any section without entities is left out.

### Energia

Tesla references: `energy-1f99eb66.webp`, `charge-stats-71b09873.webp`.

What exists today stays:

- the node picker: "Solare", "Casa", "Batterie", "Rete"
- the period title and its picker: "Oggi", "Ultimi 7 giorni", "Ultimi 30 giorni"
- the large totals
- the chart, with a reading for any moment you select
- the breakdown of where the energy came from or went

New:

- **"Anno"** in the period picker: twelve monthly bars labelled G F M A M G L A S O
  N D, as on Tesla's yearly Energy page. Home Assistant's statistics already come
  by month.
- **Shares in the breakdown.** Each part gets its percentage next to its kWh, the
  way Tesla lists "99% Home" and "0% Supercharger". On "Casa" the header adds
  "Autosufficienza 82%", the share of the house's energy that did not come from
  the grid. On "Solare" it adds "Autoconsumo 64%", the share of the sun's energy
  that the house or the batteries used.
- **"Previsione"** on "Solare", if a solar forecast is set in the Energy
  dashboard (`energy/solar_forecast`). On "Oggi", a dashed line over the bars
  shows the expected production. Under the totals, "Domani 14 kWh previsti".
- **"Risparmio"**, a section at the bottom marked "Stima", after Tesla's "Petrol
  Savings". It shows how much the grid would have charged for the energy the sun
  and the batteries gave the house, plus what was earned from the energy sold to
  the grid. It appears only if a grid price is set in Home Assistant's Energy
  dashboard. quadro adds no rate plan of its own.

### Meteo

No Tesla screen in the capture: the page takes the render and the large numbers
of the others.

1. The back caret, the title "Meteo", and the status line "Percepita 5° ·
   Umidità 72%".
2. **The house under the sky**: the scene of the overview, without the readings.
   Over the sky, top left, sit the temperature in the large reading style ("8°"),
   "Poco nuvoloso", and "Max 11° · Min 2°". Exists in parts: the sky already
   follows the weather and the sun.
3. **"Prossime 24 ore"**: a scrolling strip with one column per hour, showing the
   time ("Ora" for the first), the condition icon, and the temperature. Under
   them, the chance of rain appears in the accent color when it is 20% or more.
4. **"Prossimi 7 giorni"**: rows without dividers, as in Tesla's lists. Each has
   the day ("Oggi", "Mar", "Mer"), the condition icon, the chance of rain when it
   is 20% or more, then the low, a bar, and the high. The bar spans the day's low
   to high against the range of the whole week.
5. **"Dettagli"**: readings in two columns, each with a muted label over a large
   value. Each appears only if the entity has it:
   - "Vento" "12 km/h NO"
   - "Umidità" "72%"
   - "Pressione" "1018 hPa"
   - "Indice UV" "2"
   - "Alba" "07:41" and "Tramonto" "16:39", from `sun.sun`
   - "Sensore di casa" "7,4°", the outside sensor of the heating, next to the
     provider's figure
6. **"Per la casa"**: rows that tie the weather to the house, each opening its
   page.
   - "Sole": "Domani 14 kWh previsti", if a solar forecast is set (see Energia).
   - "Riscaldamento": "Stanotte −2°: acqua del pavimento a 27°". It comes from the
     heating curve, applied to the night's low, and is marked "stima".
   - "Pioggia": "Dalle 18 alle 23", the next stretch of hours with rain.
7. At the bottom, the provider's `attribution`, small and muted.

The forecasts come from `weather/subscribe_forecast`, hourly and daily. Each is
held open only while a view needs it. The overview's weather line needs the
hourly one for "Pioggia dalle 18". The provider updates it about once an hour, so
that subscription costs little.

### Programmi

Tesla references: `scheduling-charging-54764f7e.webp`,
`scheduling-charging-385f6feb.webp`.

The page lists the automations of the house that run on their own, so you can
see when they run and pause one. It does not edit them: that stays in Home
Assistant.

1. The back caret, the title "Programmi", the status line "Prossimo: Veneziana
   alle 17:12", and on the right an arrow out of a square that opens Home
   Assistant's automations.
2. A section per subject, as Tesla groups Precondition, Charging and Light Show:
   "Riscaldamento", "Veneziana", "Robot", "Luci", "Media". Each section is listed
   in settings with its automations.
   - Section header: the subject, with "Prossimo: oggi alle 17:12" under it.
   - One raised card per automation: its name, then when it runs ("Ogni giorno
     alle 22:00", "Al tramonto"), then "Ultima volta ieri alle 17:08". A switch
     on the right turns it on or off (`automation.turn_on` / `turn_off`).
   - The run time is read from the automation's configuration
     (`automation/config`) for time and sun triggers; a sun trigger takes its
     time from `sun.sun`. For other triggers the line says "Su evento". The last
     run comes from the `last_triggered` attribute.
3. "Acqua calda": a card without a switch, showing the hot water window of
   `heatingSettings.tankHours` and "Orario stimato dai consumi". It is the heat
   pump's own timer, and quadro only guesses it.

### Impostazioni

Tesla references: `settings-14736482.webp`, `menu-d109fe47.webp`.

1. The back caret and the title "Impostazioni".
2. The account, like the profile at the top of Tesla's Menu: a circle with the
   initials, the name of the Home Assistant user (`auth/current_user`), and the
   address of Home Assistant muted under it.
3. Rows:
   - "La mia casa", detail "Impianti e ipotesi", opens the page below.
   - "Apri Home Assistant", with an arrow out of a square, opens Home Assistant
     in a new tab.
4. A divider, then "Esci" in the danger color, which asks "Uscire da Quadro?"
   just as the button in the header does today.
5. At the bottom, "Versione" on the left and the release on the right, as in
   Tesla's "App Version". semantic-release already numbers the builds.

**La mia casa** (`/impostazioni/casa`) follows Tesla's "My Home Info"
(`home-info-89f8824a.webp`):

1. The energy house, still, without readings.
2. "I miei impianti": one outlined card per device that quadro reads: the
   inverter and the batteries, the heat pump, the robot, the intercom, the TVs
   and the speakers. Each card has the device's name, its model on the right,
   and rows for the maker and the firmware, from Home Assistant's device
   registry. Nothing about the house goes into the build.
3. On the heat pump's card, the assumptions the heating page makes, so you can
   check them against the heat pump's menu: "Curva climatica (CP230)" 0,3,
   "Massimo (CP000)" 38°, "Compressore acceso oltre" 200 W, and "Acqua calda"
   09:55–12:00, marked "stimato".

### Avvisi

Opened from the bell in the header. There is no page like it in the capture:
Tesla's messages icon opens an inbox.

1. The back caret and the title "Avvisi".
2. Home Assistant's persistent notifications, kept up to date with
   `persistent_notification/subscribe`. Each row has the title, the message
   under it, and the time on the right; swiping or a close button dismisses it.
3. "Non disponibili": the entities quadro uses that do not answer, for example
   "Veneziana" with "Non risponde da 2 ore".
4. With nothing to list: "Nessun avviso".

## Later

These need entities that quadro does not read yet. Each would become a menu row
or a card once the house has them.

- **"Elettrodomestici"**, if the washing machine, dishwasher or dryer report
  their program, either through their own integration or through a smart plug's
  power. Each appears in "Adesso" while it runs ("Lavatrice · Finisce alle
  15:40"). The surplus tip could then name the one that is loaded and waiting.
- **"Sicurezza"**, after Tesla's Security & Drivers, if there is an alarm,
  cameras or door and window sensors. The rows would be "Allarme" with a switch,
  "Telecamere" opening a live view (`live-camera-7b38ed5b.webp`), and "Porte e
  finestre" with "Tutto chiuso" as its detail. The intercom's rings would join
  Storico.
- **"Batterie"**, a Powerwall-style page with the backup reserve and the
  inverter's mode, if the inverter's integration exposes them as `number` and
  `select` entities. Until then, the batteries stay a node of "Energia".
- **Who is home**, from the `person` entities, as a third line in the overview's
  header ("Marco e Miriam sono a casa") rather than a page, provided the phones
  report their position to Home Assistant.
- **Weather warnings**, if an integration such as Meteoalarm provides them: a
  card at the top of "Adesso" in the danger color ("Allerta gialla per vento
  fino alle 20").

## Open questions

1. Media:
   - Which TVs, and through which integrations? Each one changes what the
     remote can do.
   - Which speakers does Spotify play on, and in which rooms are they?
   - Is the Plex server itself in Home Assistant, or only its clients?
2. Which entities does the robot's integration expose for rooms, battery,
   consumables and cleaning mode? They decide how much of "Pulizie" can be built.
3. Should quadro change the setpoints and modes of the heating zones, or only
   show them? Which presets do the zones have?
4. Which automations belong in "Programmi"?
5. Energy:
   - Is a grid price set in Home Assistant's Energy dashboard? Without one,
     "Risparmio" stays hidden.
   - Is a solar forecast set? Without one, "Previsione" stays hidden.
6. Are there cameras, an alarm, door sensors, or appliances that report their
   program?
