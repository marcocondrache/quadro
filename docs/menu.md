# Menu and pages

What the menu of quadro lists, and what each page it leads to shows. It follows
the Home and vehicle screens of the Tesla app. Screenshots of those screens are
in `.reference/tesla/`, and each section below names the ones it draws on.

Labels are quoted as they appear in the English interface. `t({ en, it })` gives
each its Italian.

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

The capture has no weather or media screens. The Weather and Media pages below are
built from these same patterns.

## The menu

On phones, the menu is the list under the overview. On wide screens, it is the
column beside every page, with "Overview" first so you can get back to the
overview.

The order follows Tesla's vehicle screen, which starts with Controls and Climate:
first the rows you act from, then the rows you read, then the rare ones. A thin
line separates "Settings" from the rest.

| Row         | Icon                    | Detail line                                              | Route        | Today                                    |
| ----------- | ----------------------- | -------------------------------------------------------- | ------------ | ---------------------------------------- |
| "Controls"  | `SlidersHorizontalIcon` | "2 lights on", "1 light on"; none when all are off       | `/controls`  | exists, with History                     |
| "Media"     | `PlayCircleIcon`        | "Blue in Green · Kitchen"; none when nothing plays       | `/media`     | exists, players to fill in               |
| "Heating"   | `ThermometerHotIcon`    | "Inside 21.5° · Running"                                 | `/heating`   | exists, with the zone panel and "Rooms"  |
| "Cleaning"  | `BroomIcon`             | "Docked · 100%", "Cleaning · Living room"                | `/cleaning`  | exists, sensors to fill in               |
| "Energy"    | `LightningIcon`         | "12.4 kWh generated today"                               | `/energy`    | exists, with "Year", shares and forecast |
| "Weather"   | `CloudSunIcon`          | "High 11° · Low 2°"; after 18:00 "Rain tomorrow · 9°/3°" | `/weather`   | exists                                   |
| "Schedules" | `AlarmIcon`             | "3 active"                                               | `/schedules` | exists, sections to fill in              |
| "Settings"  | `GearIcon`              | none                                                     | `/settings`  | exists, with "My home"                   |

Rules for the rows:

- **The detail is one fact, and only when it says something.** "Controls" stays
  silent when every light is off, and "Media" when nothing plays, as Tesla's
  Controls row always is.
- **"Heating" shows the inside temperature, not the floor water.** Today
  the detail reads "Running · Water at 31°". The water temperature is worked
  out from the weather curve, not measured, and it is not what you check before
  you open the page. "Inside" is the current temperature of the first zone in
  `heatingSettings`, and it pairs with the "Outside" of the heating page's status
  line.
- **"Weather" doesn't repeat the header.** The overview already gives the weather
  of the moment, so the row gives the day's range, and tomorrow's weather in the
  evening.
- **The rows read the smallest slice of the store they can.** "Schedules" counts
  the automations that are switched on from their states alone. Showing the next
  run there would need each automation's configuration, an extra round trip for
  every row the overview draws. The page fetches those configurations instead.

**The header.** The overview header keeps "Home". On the right, the sign-out icon
gives way to a bell that opens **Notifications**. The bell gets a dot when anything is
listed there; Tesla puts its messages icon in the same place. Signing out moves
to **Settings**, the way Tesla keeps account actions off its home screens.

## Pages

### Home, the overview

Tesla references: `onboarding-c0a37ffb.webp`, `my-home-e9185aa7.webp`.

Today the overview feels thin for four reasons:

- Nothing at the top is in color or in a sentence: "Home" and the weather sit
  there in grey.
- Everything under the render looks the same at every hour: four grey icons and
  three rows.
- Nothing tells what is happening right now, like music in the kitchen, the
  robot at work, or rain due at six.
- On wide screens the rows move to the side column, so the main column holds
  only the render and the four icons.

The new overview, from top to bottom:

1. **The header.** "Home" with the bell on the right, then two lines:
   - The status, as on Tesla's vehicle screen. It starts with a battery glyph
     filled to the batteries' level and "78%", both green while the batteries
     charge, with a bolt. After it comes a short phrase about the house: "· Off
     the grid" while the grid gives less than 50 W, "· To the grid 2.4 kW" while the
     house sells energy, and "· From the grid 1.2 kW" otherwise. It reads the same
     entities as the render, so it adds no subscription. Without batteries, the
     glyph and the percentage are left out.
   - The weather, muted: "Partly cloudy · 8° · Rain from 18:00". The last part
     is the first hour in the next 12 with a 50% or higher chance of rain or
     snow. It is left out when none is expected.
2. **The energy house**: the render with the cables, the live readings and the
   sky. Exists. Tapping a reading opens "Energy" on that node.
3. **The quick controls**: four icons without labels for the pedestrian gate,
   lights off, the blind and the robot. Exists.
4. **"Now"**, new: cards that appear only while they matter, the way Tesla's
   charging card appears only while the car is plugged in. Several can show at
   once, always in this order:
   - **Media.** The cover at 48 px with rounded corners, the title, then "Miles
     Davis · Kitchen" muted, and a play/pause button on the right. A 2 px progress
     line runs along the card's bottom edge. The card shows the player that
     started last, and tapping it opens "Media" on that player.
   - **Robot.** "Robot" in the row's weight, then "· Cleaning" muted, and a
     metrics line when the integration reports one: "Living room · 12 m² ·
     18 min". Split actions sit at the bottom: "Pause | Return to dock" while it
     cleans, "Resume | Return to dock" while it is paused. On an error, the
     card says "Robot · Error", gives the error text, and offers "Return to
     dock". It is hidden while the robot is docked, idle or returning.
   - **Surplus energy**, a tip in the style of Tesla's "Charge Tip". It has the
     green dot, the green title "Extra energy", and the text "Batteries full and
     2.4 kW going to the grid: a good time for the washing machine and the
     dishwasher". It
     appears once the batteries are above 95% and more than 1 kW has gone to the
     grid for 10 minutes. It leaves when that falls under 0.5 kW, so it doesn't
     flicker around the threshold.
5. **Phones: the menu rows.** **Wide screens: tiles.** There the rows are already
   in the side column, so the main column uses the space for content: raised
   tiles in two columns, each with its title, a caret, and a link to its page.
   - "Weather": the temperature large, the condition, and the next 6 hours in a
     small strip.
   - "Oggi": three large numbers, "Produced", "Consumed" and "Self-sufficiency".
     They come from the day's history that "Energy" already fetches.
   - "Heating": each zone with its temperature and setpoint, and what the
     heat pump is doing.

### Controls

Tesla reference: `controls-4192225f.webp`, along with `history-a1ea4590.webp` for
its history page.

1. The back caret, the title "Controls", and a history icon
   (`ClockCounterClockwiseIcon`) on the right that opens **History**.
2. The house behind its gates, with "Pedestrian gate · Open" and "Driveway gate ·
   Operate"
   on the gates. Each asks for confirmation first. Exists.
3. A labelled action row: "Lights", "Blind", "Robot", each with its
   state under it. Exists. Tesla's Controls page has the same row (Flash, Honk,
   Start, Vent), with labels, unlike the icons-only row of the home screen.
4. A "Lights" section: one row per light from `controlsSettings.lights`, each with
   a switch. Exists.

**History** (`/controls/history`) is new. No sensor tells whether a gate is open,
so the only way to know who let someone in is the record of commands. The page
lists the presses of both gate buttons over the last 7 days, read once from
Home Assistant's logbook (`logbook/get_events`), grouped under "Today", "Yesterday"
and then the date. Each row reads "Pedestrian gate" with "Opened by Marco" under it,
and the time on the right, like the rows of `charge-history-2df18314.webp`.
With nothing to list, it says "No commands in the last 7 days".

Once the house has more than about eight lights, "Lights" should become a menu row
of its own, with its lights grouped by floor and "2 on" as its detail.

### Media

Tesla references: `changing-climate-control-settings-23528f19.webp` for the
picture over a panel of controls, and `onboarding-c0a37ffb.webp` for the card.

**Media is grouped by where it plays, not by app.** The living room TV is a
single player whether it shows Plex, Netflix or its own tuner. Spotify shows up
in the room of the speaker it plays on. `mediaSettings` lists the players. Each
has:

- a label ("Living room TV", "Kitchen")
- the TV's or the speaker's own `media_player`
- the entities of the apps that can play on it, such as the Plex client or the
  Android TV or Chromecast entity
- its `remote` entity, if it has one

Spotify is a single `media_player` for the account. Its `source` names the
speaker it plays on, and the settings map those names to players.

1. The back caret, the title "Media", and the status line "2 playing".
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
   - split actions at the bottom: "Move to… | Turn off". "Move to…" is offered
     only for Spotify, and lists its speakers (`media_player.select_source`).
     "Turn off" turns a TV off and pauses a speaker.
5. **"Remote"**, for TVs only: an outlined button that opens a sheet with
   only what the TV's entities support:
   - power
   - "Source", choosing from the TV's `source_list` ("HDMI 1", "Plex",
     "Netflix")
   - the arrow pad, OK, back and home (`remote.send_command`)
   - volume and channel up and down
6. **"Favorites"**: a scrolling row of square covers listed in the settings, such
   as Spotify playlists, radio stations or Plex libraries. One tap plays it on the
   selected player (`media_player.play_media`).
7. **"Continue watching"**, when a TV is selected: the On Deck of the Plex
   server, browsed with `media_player/browse_media`. Its pictures go through
   Home Assistant and need signed paths (`auth/sign_path`).
8. With two or more playing, an outlined button at the bottom: "Pause
   all".

When the selected player is idle, the picture gives way to the player's name and
"Off" or "Paused". The panel then keeps only the volume, and "Favorites"
moves up.

Home Assistant doesn't push the position every second. It sends `media_position`
along with `media_position_updated_at`. The progress bar advances on its own with
a timer, so it is the only thing that renders every second.

### Heating

Tesla reference: `changing-climate-control-settings-23528f19.webp`.

1. The back caret, the title "Heating", and the status line "Running ·
   Outside 6°". Exists.
2. The heating house: the floor loop, the indoor unit, the outdoor unit with its
   fan, and their callouts. Exists.
3. **The zone panel**, new. It is the counterpart of Tesla's climate sheet, set
   on a raised surface:
   - a segmented control "Ground floor | First floor" above everything else in
     the panel, which picks the zone
   - the line "Inside 21.5° · Outside 6°" under it
   - the setpoint: `<` "21.0°" `>`, in steps of 0.5°, sent with
     `climate.set_temperature`
   - on the left, a power icon labelled "On" or "Off" that switches the
     zone between `heat` and `off`
   - on the right, the zone's preset ("Eco", "Away"…), only if the entity has
     `preset_modes`
   - under the panel, a muted note: "The floor takes a few hours to change
     temperature". Without it, a change that shows no effect for an hour looks
     like a failure.
4. **"Rooms"**, new: one row per thermostat in `heatingSettings.entities.thermostats`,
   with the room, its current temperature on the right, and "Calling for heat" as
   the detail while it opens its circuit. Today these entities only work out
   whether the heat goes to the floor.

The "Zones" list of today becomes the segmented control of the zone panel.

### Cleaning

Tesla references: `onboarding-c0a37ffb.webp` (the charging card),
`service-863d9293.webp`.

1. The back caret, the title "Cleaning", and the status line "Docked ·
   Battery 100%".
2. The robot card, the same card as in "Now" on the overview, but always
   shown. While the robot is docked, its only action is "Start cleaning".
3. "Suction", a segmented control built from the vacuum's `fan_speed_list` and
   sent with `vacuum.set_fan_speed`. The integration's labels get their names in
   the settings.
4. "Rooms", if the integration exposes room segments: one switch per room,
   choosing what "Start cleaning" cleans. With none switched on, the robot
   cleans everything.
5. "Maintenance", if the integration has sensors for them: the life left of the
   main brush, the side brush, the filter and the mop pads, as percentages on the
   right of each row. This follows Tesla's Service page.

The robot's settings go next to `controlsSettings.robot`: the battery sensor (the
vacuum's own `battery_level` attribute is going away in Home Assistant), the rooms
and the consumables. Any section without entities is left out.

### Energy

Tesla references: `energy-1f99eb66.webp`, `charge-stats-71b09873.webp`.

What exists today stays:

- the node picker: "Solar", "Home", "Battery", "Grid"
- the period title and its picker: "Today", "Last 7 days", "Last 30 days"
- the large totals
- the chart, with a reading for any moment you select
- the breakdown of where the energy came from or went

New:

- **"Year"** in the period picker: twelve monthly bars labelled J F M A M J J A S O
  N D, as on Tesla's yearly Energy page. Home Assistant's statistics already come
  by month.
- **Shares in the breakdown.** Each part gets its percentage next to its kWh, the
  way Tesla lists "99% Home" and "0% Supercharger". On "Home" the header adds
  "Self-sufficiency 82%", the share of the house's energy that did not come from
  the grid. On "Solar" it adds "Self-consumption 64%", the share of the sun's energy
  that the house or the batteries used.
- **"Forecast"** on "Solar", if a solar forecast is set in the Energy
  dashboard (`energy/solar_forecast`). On "Oggi", a dashed line over the bars
  shows the expected production. Under the totals, "14 kWh expected tomorrow".
- **"Savings"**, a section at the bottom marked "Estimate", after Tesla's "Petrol
  Savings". It shows how much the grid would have charged for the energy the sun
  and the batteries gave the house, plus what was earned from the energy sold to
  the grid. It appears only if a grid price is set in Home Assistant's Energy
  dashboard. quadro adds no rate plan of its own.

### Weather

No Tesla screen in the capture: the page takes the render and the large numbers
of the others.

1. The back caret, the title "Weather", and the status line "Feels like 5° ·
   Humidity 72%".
2. **The house under the sky**: the scene of the overview, without the readings.
   Over the sky, top left, sit the temperature in the large reading style ("8°"),
   "Partly cloudy", and "High 11° · Low 2°". Exists in parts: the sky already
   follows the weather and the sun.
3. **"Next 24 hours"**: a scrolling strip with one column per hour, showing the
   time ("Now" for the first), the condition icon, and the temperature. Under
   them, the chance of rain appears in the accent color when it is 20% or more.
4. **"Next 7 days"**: rows without dividers, as in Tesla's lists. Each has
   the day ("Today", "Tue", "Wed"), the condition icon, the chance of rain when it
   is 20% or more, then the low, a bar, and the high. The bar spans the day's low
   to high against the range of the whole week.
5. **"Details"**: readings in two columns, each with a muted label over a large
   value. Each appears only if the entity has it:
   - "Wind" "12 km/h NW"
   - "Humidity" "72%"
   - "Pressure" "1,018 hPa"
   - "UV index" "2"
   - "Sunrise" "07:41" and "Sunset" "16:39", from `sun.sun`
   - "Home sensor" "7.4°", the outside sensor of the heating, next to the
     provider's figure
6. **"For the house"**: rows that tie the weather to the house, each opening its
   page.
   - "Sun": "14 kWh expected tomorrow", if a solar forecast is set (see Energy).
   - "Heating": "Tonight −2°: floor water at 27°". It comes from the
     heating curve, applied to the night's low, and is marked "estimate".
   - "Rain": "From 18:00 to 23:00", the next stretch of hours with rain.
7. At the bottom, the provider's `attribution`, small and muted.

The forecasts come from `weather/subscribe_forecast`, hourly and daily. Each is
held open only while a view needs it. The overview's weather line needs the
hourly one for "Rain from 18:00". The provider updates it about once an hour, so
that subscription costs little.

### Schedules

Tesla references: `scheduling-charging-54764f7e.webp`,
`scheduling-charging-385f6feb.webp`.

The page lists the automations of the house that run on their own, so you can
see when they run and pause one. It does not edit them: that stays in Home
Assistant.

1. The back caret, the title "Schedules", the status line "Next: Blind
   at 17:12", and on the right an arrow out of a square that opens Home
   Assistant's automations.
2. A section per subject, as Tesla groups Precondition, Charging and Light Show:
   "Heating", "Blind", "Robot", "Lights", "Media". Each section is listed
   in settings with its automations.
   - Section header: the subject, with "Next: today at 17:12" under it.
   - One raised card per automation: its name, then when it runs ("Every day
     at 22:00", "At sunset"), then "Last run yesterday at 17:08". A switch
     on the right turns it on or off (`automation.turn_on` / `turn_off`).
   - The run time is read from the automation's configuration
     (`automation/config`) for time and sun triggers; a sun trigger takes its
     time from `sun.sun`. For other triggers the line says "On an event". The last
     run comes from the `last_triggered` attribute.
3. "Hot water": a card without a switch, showing the hot water window of
   `heatingSettings.tankHours` and "Hours estimated from consumption". It is the heat
   pump's own timer, and quadro only guesses it.

### Settings

Tesla references: `settings-14736482.webp`, `menu-d109fe47.webp`.

1. The back caret and the title "Settings".
2. The account, like the profile at the top of Tesla's Menu: a circle with the
   initials, the name of the Home Assistant user (`auth/current_user`), and the
   address of Home Assistant muted under it.
3. Rows:
   - "My home", detail "Systems and assumptions", opens the page below.
   - "Open Home Assistant", with an arrow out of a square, opens Home Assistant
     in a new tab.
4. A divider, then "Sign out" in the danger color, which asks "Sign out of Quadro?"
   just as the button in the header does today.
5. At the bottom, "Version" on the left and the release on the right, as in
   Tesla's "App Version". semantic-release already numbers the builds.

**My home** (`/settings/home`) follows Tesla's "My Home Info"
(`home-info-89f8824a.webp`):

1. The energy house, still, without readings.
2. "My systems": one outlined card per device that quadro reads: the
   inverter and the batteries, the heat pump, the robot, the intercom, the TVs
   and the speakers. Each card has the device's name, its model on the right,
   and rows for the maker and the firmware, from Home Assistant's device
   registry. Nothing about the house goes into the build.
3. On the heat pump's card, the assumptions the heating page makes, so you can
   check them against the heat pump's menu: "Heating curve (CP230)" 0.3,
   "Maximum (CP000)" 38°, "Compressor on above" 200 W, and "Hot water"
   09:55–12:00, marked "estimated".

### Notifications

Opened from the bell in the header. There is no page like it in the capture:
Tesla's messages icon opens an inbox.

1. The back caret and the title "Notifications".
2. Home Assistant's persistent notifications, kept up to date with
   `persistent_notification/subscribe`. Each row has the title, the message
   under it, and the time on the right; swiping or a close button dismisses it.
3. "Unavailable": the entities quadro uses that do not answer, for example
   "Blind" with "Not responding for 2 hours".
4. With nothing to list: "No notifications".

## Later

These need entities that quadro does not read yet. Each would become a menu row
or a card once the house has them.

- **"Appliances"**, if the washing machine, dishwasher or dryer report
  their program, either through their own integration or through a smart plug's
  power. Each appears in "Now" while it runs ("Washing machine · Done at
  15:40"). The surplus tip could then name the one that is loaded and waiting.
- **"Security"**, after Tesla's Security & Drivers, if there is an alarm,
  cameras or door and window sensors. The rows would be "Alarm" with a switch,
  "Cameras" opening a live view (`live-camera-7b38ed5b.webp`), and "Doors and
  windows" with "All closed" as its detail. The intercom's rings would join
  History.
- **"Batteries"**, a Powerwall-style page with the backup reserve and the
  inverter's mode, if the inverter's integration exposes them as `number` and
  `select` entities. Until then, the batteries stay a node of "Energy".
- **Who is home**, from the `person` entities, as a third line in the overview's
  header ("Marco and Miriam are home") rather than a page, provided the phones
  report their position to Home Assistant.
- **Weather warnings**, if an integration such as Meteoalarm provides them: a
  card at the top of "Now" in the danger color ("Yellow wind warning
  until 20:00").

## Open questions

1. Media:
   - Which TVs, and through which integrations? Each one changes what the
     remote can do.
   - Which speakers does Spotify play on, and in which rooms are they?
   - Is the Plex server itself in Home Assistant, or only its clients?
2. Which entities does the robot's integration expose for rooms, battery,
   consumables and cleaning mode? They decide how much of "Cleaning" can be built.
3. Should quadro change the setpoints and modes of the heating zones, or only
   show them? Which presets do the zones have?
4. Which automations belong in "Schedules"?
5. Energy:
   - Is a grid price set in Home Assistant's Energy dashboard? Without one,
     "Savings" stays hidden.
   - Is a solar forecast set? Without one, "Forecast" stays hidden.
6. Are there cameras, an alarm, door sensors, or appliances that report their
   program?
