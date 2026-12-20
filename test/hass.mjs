// A mock Home Assistant with a chicken coop: an automatic pop-hole door (a cover), a counter of today's eggs, feed and
// water levels in %, a temperature sensor inside, all in the "coop" area, and the sun; callWS answers the recorder
// (no statistics for a counter) and the counter's history over the last 6 days, recording every call in `ws`.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-11-22T00:00:00Z" });
export const midnight = (now, d = 0) => {
  const t = new Date(now);
  t.setHours(0, 0, 0, 0);
  t.setDate(t.getDate() + d);
  return t.getTime();
};
// The eggs at the end of each of the last 6 days, oldest first.
export const WEEK = [5, 4, 6, 3, 5, 4];

export const makeHass = ({ now, door = "open", position = 100, eggs = 4, feed = 62, water = 80, night = false, ws = true } = {}) => {
  const iso = (t) => new Date(t).toISOString();
  const calls = [];
  const services = [];
  const states = {
    "cover.coop_door": st("cover.coop_door", door, { friendly_name: "Coop door", device_class: "door", current_position: position }),
    "counter.coop_eggs": st("counter.coop_eggs", String(eggs), { friendly_name: "Coop eggs today" }),
    "sensor.coop_feed_level": st("sensor.coop_feed_level", String(feed), { friendly_name: "Coop feed level", unit_of_measurement: "%" }),
    "sensor.coop_water_level": st("sensor.coop_water_level", String(water), { friendly_name: "Coop water level", unit_of_measurement: "%" }),
    "sensor.coop_temperature": st("sensor.coop_temperature", "6.2", { friendly_name: "Coop temperature", unit_of_measurement: "°C", device_class: "temperature" }),
    "sensor.kitchen_temperature": st("sensor.kitchen_temperature", "21", { friendly_name: "Kitchen temperature", unit_of_measurement: "°C", device_class: "temperature" }),
    "sun.sun": st("sun.sun", night ? "below_horizon" : "above_horizon", {
      // 17:12 today (or tomorrow by night), 08:05 tomorrow.
      next_setting: iso(midnight(now, night ? 1 : 0) + (17 * 60 + 12) * 60000),
      next_rising: iso(midnight(now, 1) + (8 * 60 + 5) * 60000),
    }),
  };
  const area = (id) => (id.includes("coop") ? "coop" : id.includes("kitchen") ? "kitchen" : null);
  const hass = {
    language: "en",
    locale: { language: "en", time_format: "24" },
    themes: { darkMode: false },
    areas: { coop: { area_id: "coop", name: "Chicken coop" }, kitchen: { area_id: "kitchen", name: "Kitchen" } },
    devices: {},
    entities: Object.fromEntries(Object.keys(states).map((id) => [id, { entity_id: id, platform: "demo", area_id: area(id) }])),
    states,
    ws: calls,
    services,
    callService: (domain, service, data) => {
      services.push([domain, service, data]);
      return Promise.resolve();
    },
  };
  if (ws)
    hass.callWS = async (msg) => {
      calls.push(msg);
      if (msg.type === "recorder/statistics_during_period") return {};
      if (msg.type === "history/history_during_period")
        return { "counter.coop_eggs": WEEK.map((n, i) => ({ s: String(n), lu: (midnight(now, i - 6) + 18 * 3.6e6) / 1000 })) };
      return null;
    };
  return hass;
};
