// Renders the chicken coop cards with the mock coop and saves the README screenshots (each with its -dark twin).
// Usage: npm install && npm run build && node scripts/screenshots/chicken-coop.mjs
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Every capture by its file name, with its scene; animations: false stills the hens and the door, so a capture only
// changes when the card does.
const CAPTURES = {
  "chicken-coop-day": { scene: "day" },
  "chicken-coop-eggs": { scene: "day", open: ".fh" },
  "chicken-coop-night": { scene: "night" },
  "chicken-coop-night_open": { scene: "night_open" },
  "chicken-coop-low": { scene: "low" },
  "chicken-coop-plain": { scene: "day", config: { illustration: false } },
  "chicken-coop-narrow": { scene: "day", width: 300 },
  "chicken-coop-mini-day": { scene: "day" },
  "chicken-coop-mini-night": { scene: "night" },
  "chicken-coop-mini-zoom": { scene: "day", open: ".zoom" },
};

for (const [name, s] of Object.entries(CAPTURES)) {
  const mini = name.startsWith("chicken-coop-mini-");
  const prefix = mini ? "chicken-coop-mini" : "chicken-coop";
  const shots = pair(name.slice(prefix.length + 1), { ...s, config: { animations: false, ...s.config } });
  // One clock per scene: each shot is rendered in a page of its own, with that scene's time.
  await shoot({ prefix, tag: mini ? "chicken-coop-mini-card" : "chicken-coop-card", shots, setup, ws: pageScript(s.scene) });
}
