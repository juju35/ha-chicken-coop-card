# Changelog

## 1.0.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-20

### Features
- **Chicken Coop Card** (`custom:chicken-coop-card`): the coop's tiles — the automatic pop-hole door with the time it closes or opens next, today's eggs, the feed and water levels (amber when low, red when almost out), the temperature inside and the next sunset — the eggs of the week in a foldable section (one bar a day, today highlighted, the week's total) and the buttons to close or open the door and to add an egg.
- **Illustrated header**: the coop on its meadow, its door sliding up and down with the real door, the hens pecking by day and shut in by night, the window lit at night and today's eggs in the basket; night follows the dark theme or `illustration_theme`.
- **States**: closed, door open, opening / closing, feed or water low, and still open after the closing time — sunset or `close_at` — once its grace has passed (`close_grace`, 30 min by default; red).
- **Found by itself** in the coop's `area`, or each entity named; a cover, a switch, a lock or a door sensor for the door; a counter or an input number for the eggs.
- **Chicken Coop Mini Card** (`custom:chicken-coop-mini-card`): the banner alone with its chips (door, eggs, low levels) and a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
