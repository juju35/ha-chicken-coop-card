# ha-chicken-coop-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-chicken-coop-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-chicken-coop-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-chicken-coop-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-chicken-coop-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-chicken-coop-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-chicken-coop-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-chicken-coop-card)](https://github.com/juju35/ha-chicken-coop-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-chicken-coop-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/images/icon.svg" alt="Chicken Coop Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-chicken-coop-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

An illustrated Lovelace card for a **chicken coop**: the automatic pop-hole door and when it closes, the eggs laid today and over the week, the feed and water levels, the temperature inside — under a drawing of the coop that follows them.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-chicken-coop-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Chicken coop](#screenshots) | `custom:chicken-coop-card` | One tile per reading (door, eggs today, feed, water, inside temperature, next sunset), the eggs of the week in a foldable section and the door and egg buttons, under the coop drawn on its meadow. |
| [Chicken coop mini](#chicken-coop-mini) | `custom:chicken-coop-mini-card` | The banner alone: the door, today's eggs and the low levels as chips, with a zoom to the full card. |

| By day | Eggs of the week |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-day.png" alt="By day" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-eggs.png" alt="Eggs of the week" width="400"> |

## Features

- **Pop-hole door**: open or closed, opening or closing, with the time it closes (sunset, or your own `close_at`) or opens again (sunrise); a cover, a switch, a lock or a door sensor
- **Still open after closing time**: `close_grace` minutes (30 by default) after sunset or your own `close_at`, a door still open turns the card red and says so, so the fox does not get in; the grace leaves time to doors that close a little after sunset
- **Eggs today**, and **the eggs of the week** in a foldable section: one bar a day, today highlighted, the week's total; from the recorder (a sensor's daily statistics, or a counter's history). Each day's bar is that day's highest count, so the entity must count the eggs **of the day** (back to 0 at midnight, like a counter reset by an automation); a running total since the start would show growing bars
- **Feed and water**: their level in %, amber at or under `low_level` (20 % by default), red under 10 %
- **Inside temperature** and the **next sunset** (or sunrise) as a countdown
- **Buttons**: close or open the door (`cover.close_cover` / `open_cover`, `switch.turn_on` / `turn_off`, `lock.lock` / `unlock`), and **+1 egg** for a counter or an input number
- **Status**: closed, door open, opening / closing, feed or water low, still open after sunset
- **Illustrated header**: the coop with its shingle roof on its legs, its nest box and wire run, the door sliding up and down in its rails, the hens out pecking by day and shut in by night, the window lit at night, today's eggs in the basket; the dark theme turns it to night
- **Found by itself**: give the coop's `area` and the card finds its door, eggs, feed, water and temperature (or name each one)
- **Mini card**: the banner alone with its chips; its zoom button opens the full card in place
- **Tap a tile** to open its entity's details
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

Any entity of the right domain works: the card reads Home Assistant states, whatever the integration behind them.

| Integration | What the card uses |
|---|---|
| [Sun](https://www.home-assistant.io/integrations/sun/) (built in) | The next sunset and sunrise (`sun.sun`) |
| [Counter](https://www.home-assistant.io/integrations/counter/) / [Input number](https://www.home-assistant.io/integrations/input_number/) (helpers) | Today's eggs, with the **+1 egg** button |
| [ESPHome](https://www.home-assistant.io/integrations/esphome/) (built in) | DIY door controllers (a cover or a switch), level and temperature sensors |
| [ZHA](https://www.home-assistant.io/integrations/zha/) / [MQTT](https://www.home-assistant.io/integrations/mqtt/) (built in) | Zigbee door sensors, motors and temperature sensors, also through Zigbee2MQTT |
| [Template](https://www.home-assistant.io/integrations/template/) (built in) | A cover made of a door motor and its end-stop sensors, or a level computed from a scale |

## Prerequisites

- Home Assistant 2024.8 or later
- At least the pop-hole door, or the eggs, feed or water entity; the eggs of the week need the recorder (a sensor with a `state_class`, or a counter's history)

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-chicken-coop-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-chicken-coop-card` — Type: **Dashboard**
3. Open **Chicken Coop Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-chicken-coop-card/ha-chicken-coop-card.js`.

### Manual

1. Download `ha-chicken-coop-card.js` and the `ha-chicken-coop-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-chicken-coop-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-chicken-coop-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor. In YAML:

```yaml
# Everything found in the coop's area
type: custom:chicken-coop-card
area: chicken_coop

# Each entity named, the door closing at a fixed time
type: custom:chicken-coop-card
door: cover.coop_door
eggs: counter.eggs_today
feed: sensor.coop_feeder_level
water: sensor.coop_drinker_level
temperature: sensor.coop_temperature
close_at: input_datetime.coop_closing
close_grace: 20
low_level: 25

# The banner alone on a phone dashboard
type: custom:chicken-coop-mini-card
area: chicken_coop
```

| Option | Type | Default | Description |
|---|---|---|---|
| `area` | string | | Both: the coop's area, where its entities are looked for (else among the entities named after the coop) |
| `door` | string | found | Both: the pop-hole door — a cover, a switch, a lock or a door sensor |
| `eggs` | string | found | Both: today's eggs — a counter or an input number (with the **+1 egg** button), or a sensor |
| `feed` | string | found | Both: the feed level (%) |
| `water` | string | found | Both: the water level (%) |
| `temperature` | string | found | Both: the temperature inside |
| `hens` | string | found | Both: the number of hens (a sensor or a counter) |
| `close_at` | string | sunset | Both: the door's closing time — a timestamp sensor or an input_datetime |
| `close_grace` | number | `30` | Both: minutes a door may stay open after the closing time before it is flagged |
| `low_level` | number | `20` | Both: feed and water at or under it are flagged (amber; red under 10 %) |
| `title` | string | `Chicken coop` | Card title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: when the door closes or opens, under the title |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `show_eggs_week` | boolean | `true` | Both: the eggs of the week |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the hens peck and the door slides while it moves. `false` stops everything that moves in this card, its transitions too |
| `columns` | number | `2` | YAML only: tiles per row (1–4) |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

## Screenshots

| By day | Eggs of the week | By night, closed |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-day.png" alt="By day" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-eggs.png" alt="Eggs of the week" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-night.png" alt="By night, closed" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-day-dark.png" alt="By day, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-eggs-dark.png" alt="Eggs of the week, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-night-dark.png" alt="By night, closed, dark" width="400"> |

| Still open after sunset | Feed low | Classic header |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-night_open.png" alt="Still open after sunset" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-low.png" alt="Feed low" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-plain.png" alt="Classic header" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-night_open-dark.png" alt="Still open after sunset, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-low-dark.png" alt="Feed low, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-plain-dark.png" alt="Classic header, dark" width="400"> |

| Narrow |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-narrow-dark.png" alt="Narrow, dark" width="300"> |

**Hens pecking**: by day the hens peck in the straw (still with `animations: false`, or when the system asks for reduced motion).

| Hens pecking |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-hens.gif" alt="Hens pecking" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-hens-dark.gif" alt="Hens pecking, dark" width="400"> |

**Door moving**: while the cover reports opening or closing, the door slides in its rails.

| Door opening |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-door.gif" alt="Door opening" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-door-dark.gif" alt="Door opening, dark" width="400"> |

### Chicken coop mini

| Mini, by day | Mini, by night | Mini, zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-mini-day.png" alt="Mini, by day" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-mini-night.png" alt="Mini, by night" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-mini-zoom.png" alt="Mini, zoomed in" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-mini-day-dark.png" alt="Mini, by day, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-mini-night-dark.png" alt="Mini, by night, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-chicken-coop-card/main/screenshots/chicken-coop-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="320"> |

## How it works

- **Entities**: each role set in the config wins; else, with `area`, the entities of that area (their own area or their device's) by domain and name — a cover (door, gate, garage or no class) for the door, else a switch, lock or door sensor named like a door; a counter, input number or sensor named like eggs; sensors in % named like feed or water; a temperature sensor; without `area`, only entities whose name says *coop*, *chicken*, *hens*, *poulailler*…
- **Door**: a cover's position (or open / closed / opening / closing), a lock (locked = closed), a switch or a sensor (on = open)
- **Day and night**: `sun.sun` above or below the horizon; the door closes at `close_at`, else at the next sunset, and opens at the next sunrise
- **Eggs of the week**: the daily maximum of the eggs entity over the last 7 days, from the recorder's daily statistics (`recorder/statistics_during_period`, period `day`, type `max`), else from its history (`history/history_during_period`) for a counter or an input number; fetched at first, every hour and on a new day
- **Refresh**: the card redraws on each change of its entities and every minute for the countdown

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-chicken-coop-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock coop into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) plus the card in `src/chicken-coop-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves. The **Screenshots** workflow renders the captures on each pull request and commits them to its branch.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from.

### Releasing

1. Bump `version` in `package.json` and run `npm install` (`package-lock.json`)
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-chicken-coop-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-chicken-coop-card.js` and its translation files

## Translations

The card follows the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-chicken-coop-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
