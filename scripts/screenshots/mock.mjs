// The mock home of the screenshots and animations: a chicken coop with an automatic pop-hole door (a cover), a counter
// of the eggs laid today, feed and water levels, a temperature sensor inside, and the sun. The clock is fixed, so that
// a capture only changes when the card does; the eggs of the week come from the counter's history.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-11-22T00:00:00Z" });

// 14:32 by day (sunset at 17:12, in 2 h 40); 22:00 by night.
const DAY = new Date(2026, 10, 22, 14, 32).getTime();
const NIGHT = new Date(2026, 10, 22, 22, 0).getTime();
const at = (d, h, m) => new Date(2026, 10, 22 + d, h, m).toISOString();
// The eggs of the last 6 days (today's come from the counter).
const WEEK = [5, 4, 6, 3, 5, 4];

// `scene`: day (door open by day), night (closed, the hens shut in), night_open (still open after sunset), low (feed
// almost out), opening (the door sliding up), plain (no illustration).
const SCENES = {
  day: { now: DAY, door: "open", position: 100, eggs: 4, feed: 62, water: 80, temp: 6.2 },
  night: { now: NIGHT, door: "closed", position: 0, eggs: 4, feed: 61, water: 78, temp: 3.4 },
  night_open: { now: NIGHT, door: "open", position: 100, eggs: 4, feed: 61, water: 78, temp: 3.4 },
  low: { now: DAY, door: "open", position: 100, eggs: 2, feed: 12, water: 74, temp: 6.2 },
  opening: { now: new Date(2026, 10, 22, 8, 6).getTime(), door: "opening", position: 40, eggs: 0, feed: 64, water: 82, temp: 4.1 },
};

export const nowOf = (scene) => (SCENES[scene] || SCENES.day).now;

export const pageScript = (scene = "day") => `(() => {
  const N = ${nowOf(scene)};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    if (msg.type === "history/history_during_period") return this.__ws?.history ?? {};
    return msg.type === "recorder/statistics_during_period" ? {} : null;
  };
})();`;

export const setup = (s) => {
  const v = SCENES[s.scene] || SCENES.day;
  const night = v.now >= NIGHT;
  const states = {
    "cover.coop_door": st("cover.coop_door", v.door, { friendly_name: "Coop door", device_class: "door", current_position: v.position }),
    "counter.coop_eggs": st("counter.coop_eggs", String(v.eggs), { friendly_name: "Coop eggs today" }),
    "sensor.coop_feed_level": st("sensor.coop_feed_level", String(v.feed), { friendly_name: "Coop feed level", unit_of_measurement: "%" }),
    "sensor.coop_water_level": st("sensor.coop_water_level", String(v.water), { friendly_name: "Coop water level", unit_of_measurement: "%" }),
    "sensor.coop_temperature": st("sensor.coop_temperature", String(v.temp), { friendly_name: "Coop temperature", unit_of_measurement: "°C", device_class: "temperature" }),
    "sun.sun": st("sun.sun", night || v.door === "opening" ? (night ? "below_horizon" : "above_horizon") : "above_horizon", {
      next_setting: night ? at(1, 17, 11) : at(0, 17, 12),
      next_rising: at(1, 8, 5),
    }),
  };
  // The counter's history: its count at the end of each of the last 6 days.
  const history = { "counter.coop_eggs": WEEK.map((n, i) => ({ s: String(n), lu: new Date(2026, 10, 16 + i, 18, 0).getTime() / 1000 })) };
  return {
    hass: {
      language: "en",
      locale: { language: "en", time_format: "24" },
      entities: Object.fromEntries(Object.keys(states).map((id) => [id, { entity_id: id, platform: "demo", area_id: id === "sun.sun" ? null : "coop" }])),
      areas: { coop: { area_id: "coop", name: "Chicken coop" } },
      devices: {},
      states,
      __ws: { history },
    },
    config: { area: "coop", ...s.config },
    open: s.open,
  };
};
