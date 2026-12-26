import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass, midnight } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

// 14:32 on a Sunday: the sun sets at 17:12, in 2 h 40.
const NOW = new Date(2026, 10, 22, 14, 32).getTime();
const cc = load({ now: NOW });
const { cards } = cc;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = async () => {
  for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
};

// A card whose shadow root answers every selector with nodes recording their click listeners; the eggs' history
// fetched (callWS) before the test reads it.
const make = async (tag, config, hass = makeHass({ now: NOW }), set = cards) => {
  const card = new set[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card._nodes = nodes;
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  return card;
};
const AREA = { area: "coop" };
const model = (card) => card._m ?? card._collect();

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["chicken-coop-card", "chicken-coop-mini-card"]) {
    assert.ok(cc.customElements.get(tag), tag);
    assert.ok(cc.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(cc.window.customCards.map((c) => c.type)), ["chicken-coop-card", "chicken-coop-mini-card"]);
  assert.ok(cc.window.customCards.every((c) => c.preview === true));
});

test("discovery: the area's entities by role, the coop's by name without an area, the config first", () => {
  const h = makeHass({ now: NOW });
  const ids = cc.ccEntities(h, AREA);
  assert.deepEqual(json(ids), {
    door: "cover.coop_door",
    eggs: "counter.coop_eggs",
    feed: "sensor.coop_feed_level",
    water: "sensor.coop_water_level",
    temperature: "sensor.coop_temperature",
  });
  const byName = cc.ccEntities(h, {});
  assert.equal(byName.door, "cover.coop_door");
  assert.equal(byName.temperature, "sensor.coop_temperature", "not the kitchen's");
  assert.equal(cc.ccEntities(h, { ...AREA, temperature: "sensor.kitchen_temperature" }).temperature, "sensor.kitchen_temperature");
  assert.deepEqual(json(cards["chicken-coop-card"].getStubConfig(h)), { door: "cover.coop_door" });
  h.entities["cover.coop_door"].area_id = null;
  h.entities["cover.coop_door"].device_id = "d1";
  h.devices.d1 = { area_id: "coop" };
  assert.equal(cc.ccAreaOf(h, "cover.coop_door"), "coop", "the device's area");
});

test("the door: a cover's position, a lock, a switch, a sensor", () => {
  const s = (state, attributes = {}) => ({ state, attributes });
  assert.deepEqual(json(cc.ccDoor(s("open", { current_position: 100 }), "cover.d")), { open: 1, moving: null });
  assert.deepEqual(json(cc.ccDoor(s("opening", { current_position: 40 }), "cover.d")), { open: 0.4, moving: "opening" });
  assert.deepEqual(json(cc.ccDoor(s("closed"), "cover.d")), { open: 0, moving: null });
  assert.equal(cc.ccDoor(s("locked"), "lock.d").open, 0);
  assert.equal(cc.ccDoor(s("unlocked"), "lock.d").open, 1);
  assert.equal(cc.ccDoor(s("on"), "switch.d").open, 1);
  assert.equal(cc.ccDoor(s("off"), "binary_sensor.d").open, 0);
  assert.equal(cc.ccDoor(s("unavailable"), "cover.d"), null);
});

test("times: a timestamp sensor, or an input_datetime today at its time", () => {
  assert.equal(cc.ccTimeOf({ state: "2026-11-22T17:30:00Z", attributes: {} }, NOW), Date.parse("2026-11-22T17:30:00Z"));
  assert.equal(cc.ccTimeOf({ state: "18:15:00", attributes: { has_date: false, hour: 18, minute: 15 } }, NOW), new Date(2026, 10, 22, 18, 15).getTime());
  assert.equal(cc.ccTimeOf({ state: "unknown", attributes: {} }, NOW), null);
});

test("full card by day: the banner, the tiles, the eggs of the week folded and the buttons", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("chicken-coop-card", AREA, hass);
  const m = model(card);
  assert.equal(m.state, "open");
  assert.equal(m.night, false);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner"/);
  assert.match(html, /<span class="bpt">Door open<\/span>/);
  assert.match(html, /<div class="title">Chicken coop<\/div>/);
  assert.match(html, /<div class="subt">Closes at sunset · 17:12<\/div>/);
  for (const [name, state] of [["Pop-hole door", "Open · closes 17:12"], ["Eggs today", "4 laid"], ["Feed", "62 %"], ["Water", "80 %"], ["Inside", "6.2 °C"], ["Sunset", "in 2 h 40"]])
    assert.match(html, new RegExp(`<span class="name">${name}</span><span class="state">${state}</span>`), name);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /<span class="tot">31 eggs<\/span>/, "5 + 4 + 6 + 3 + 5 + 4 + 4 today");
  assert.doesNotMatch(html, /class="ebs"/, "folded");
  assert.match(html, /data-act="door" data-close="true"/);
  assert.match(html, />Close door</);
  assert.match(html, />\+1 egg</);
  assert.ok(hass.ws.some((w) => w.type === "history/history_during_period"), "the counter's history (no statistics)");
});

test("the eggs of the week unfold, fold back on a click elsewhere and when the card leaves the page", async () => {
  const card = await make("chicken-coop-card", AREA);
  card._fold(true);
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /aria-expanded="true"/);
  assert.equal((html.match(/class="eb( now)?"/g) || []).length, 7);
  assert.equal((html.match(/class="eb now"/g) || []).length, 1, "today highlighted");
  card._onFold({ composedPath: () => [] });
  assert.equal(card._eggsOpen, false);
  card._fold(true);
  card.disconnectedCallback();
  assert.equal(card._eggsOpen, false);
  html = card.shadowRoot.innerHTML;
  assert.match(html, /aria-expanded="true"/, "the last render is kept until the next one");
});

test("the door still open is flagged after the closing time and its grace, not at sunset itself", () => {
  const sun = (state, nextSetting) => ({ state, attributes: { next_setting: new Date(nextSetting).toISOString() } });
  const at = (h, m = 0) => new Date(2026, 10, 22, h, m).getTime();
  const tomorrow1712 = new Date(2026, 10, 23, 17, 12).getTime();
  const grace = 30 * 60000;
  // Sunset at 17:12: open at 17:30 is within the grace, at 17:50 it is flagged; by day, never.
  const rise = new Date(2026, 10, 23, 8, 5).getTime();
  const last = (now) => cc.ccLastClose({ closeSt: null, sun: sun("below_horizon", tomorrow1712), now });
  assert.equal(last(at(17, 30)), at(17, 12));
  assert.equal(cc.ccOverdue({ open: true, lastClose: last(at(17, 30)), grace, now: at(17, 30), below: true, rising: rise }), false);
  assert.equal(cc.ccOverdue({ open: true, lastClose: last(at(17, 50)), grace, now: at(17, 50), below: true, rising: rise }), true);
  assert.equal(cc.ccLastClose({ closeSt: null, sun: sun("above_horizon", at(17, 12)), now: at(12) }), null);
  // A closing time of 21:00 (a time helper): nothing at 20:00 though the sun is down, flagged at 21:40, and still in the
  // early morning before sunrise; not the next day once the sun is up.
  const closeSt = { state: "21:00:00", attributes: { has_date: false, hour: 21, minute: 0 } };
  const lc = (now) => cc.ccLastClose({ closeSt, sun: null, now });
  assert.equal(cc.ccOverdue({ open: true, lastClose: lc(at(20)), grace, now: at(20), below: true, rising: rise }), false);
  assert.equal(cc.ccOverdue({ open: true, lastClose: lc(at(21, 40)), grace, now: at(21, 40), below: true, rising: rise }), true);
  const early = new Date(2026, 10, 23, 5, 0).getTime();
  assert.equal(cc.ccOverdue({ open: true, lastClose: lc(early), grace, now: early, below: true, rising: rise }), true);
  const noon = new Date(2026, 10, 23, 12, 0).getTime();
  assert.equal(cc.ccOverdue({ open: true, lastClose: lc(noon), grace, now: noon, below: false, rising: new Date(2026, 10, 24, 8, 5).getTime() }), false);
  // A closing time before sunset (20:00 in summer, the sun still up): flagged the same evening.
  const early20 = { state: "20:00:00", attributes: { has_date: false, hour: 20, minute: 0 } };
  const t = at(20, 45);
  assert.equal(cc.ccOverdue({ open: true, lastClose: cc.ccLastClose({ closeSt: early20, sun: null, now: t }), grace, now: t, below: false }), true);
});

test("a day starts at midnight in Home Assistant's time zone", () => {
  const t = Date.parse("2026-11-22T20:00:00Z");
  assert.equal(new Date(cc.rcDayStart(t, "Pacific/Auckland")).toISOString(), "2026-11-22T11:00:00.000Z");
  assert.equal(new Date(cc.rcDayStart(t, "America/New_York", 1)).toISOString(), "2026-11-23T05:00:00.000Z");
});

test("states: closed, still open after sunset, low feed, opening, offline, no coop", async () => {
  const closed = await make("chicken-coop-card", AREA, makeHass({ now: NOW, door: "closed", position: 0 }));
  assert.equal(model(closed).state, "closed");
  assert.match(closed.shadowRoot.innerHTML, />Open door</);
  // 22:00, the sun set at 17:12: the door still open is flagged.
  const NIGHT = new Date(2026, 10, 22, 22, 0).getTime();
  const night = await make("chicken-coop-card", AREA, makeHass({ now: NIGHT, night: true }), load({ now: NIGHT }).cards);
  assert.equal(model(night).state, "night_open");
  assert.match(night.shadowRoot.innerHTML, /<span class="bpt">Still open<\/span>/);
  assert.match(night.shadowRoot.innerHTML, /Opens at sunrise · 08:05/);
  assert.match(night.shadowRoot.innerHTML, /<span class="name">Sunrise<\/span>/);
  const low = await make("chicken-coop-card", AREA, makeHass({ now: NOW, feed: 8 }));
  assert.equal(model(low).state, "low");
  assert.match(low.shadowRoot.innerHTML, /<span class="bpt">Feed low<\/span>/);
  assert.match(low.shadowRoot.innerHTML, /--t:var\(--rc-alert\)"><span class="ic"><ha-icon icon="mdi:grain">/, "under 10 %: red");
  const lowWater = await make("chicken-coop-card", AREA, makeHass({ now: NOW, water: 15 }));
  assert.match(lowWater.shadowRoot.innerHTML, /<span class="bpt">Water low<\/span>/);
  const opening = await make("chicken-coop-card", AREA, makeHass({ now: NOW, door: "opening", position: 40 }));
  assert.equal(model(opening).state, "opening");
  assert.match(opening.shadowRoot.innerHTML, /Opening…/);
  const h = makeHass({ now: NOW });
  h.states["cover.coop_door"].state = "unavailable";
  const off = await make("chicken-coop-card", AREA, h);
  assert.equal(model(off).state, "offline");
  const none = await make("chicken-coop-card", { area: "kitchen" });
  assert.equal(model(none).state, "none");
  assert.match(none.shadowRoot.innerHTML, /No coop found/);
});

test("the buttons call the door's and the counter's services", async () => {
  for (const [door, state, expected] of [
    ["cover.coop_door", "open", ["cover", "close_cover"]],
    ["lock.coop_door", "locked", ["lock", "unlock"]],
    ["switch.coop_door", "on", ["switch", "turn_off"]],
  ]) {
    const hass = makeHass({ now: NOW });
    hass.states[door] = { entity_id: door, state, attributes: {} };
    const card = await make("chicken-coop-card", { ...AREA, door }, hass);
    const close = state === "open" || state === "on";
    card._act({ stopPropagation() {} }, "door", close);
    assert.deepEqual(json(hass.services.at(-1)), [...expected, { entity_id: door }], door);
  }
  const hass = makeHass({ now: NOW });
  const card = await make("chicken-coop-card", AREA, hass);
  card._act({ stopPropagation() {} }, "egg");
  assert.deepEqual(json(hass.services.at(-1)), ["counter", "increment", { entity_id: "counter.coop_eggs" }]);
});

test("a plain eggs sensor: no « +1 egg », the eggs of the week from its daily statistics", async () => {
  const hass = makeHass({ now: NOW });
  hass.states["sensor.coop_eggs_today"] = { entity_id: "sensor.coop_eggs_today", state: "3", attributes: { state_class: "measurement" } };
  hass.callWS = async (msg) => {
    hass.ws.push(msg);
    return msg.type === "recorder/statistics_during_period" ? { "sensor.coop_eggs_today": [{ start: midnight(NOW, -2), max: 6 }, { start: midnight(NOW, -1), max: 5 }] } : null;
  };
  const card = await make("chicken-coop-card", { ...AREA, eggs: "sensor.coop_eggs_today" }, hass);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /\+1 egg/);
  assert.match(card.shadowRoot.innerHTML, /<span class="tot">14 eggs<\/span>/);
  assert.equal(hass.ws[0].types[0], "max");
});

test("every tile opens its details", async () => {
  const card = await make("chicken-coop-card", AREA);
  const events = [];
  card.dispatchEvent = (e) => events.push(e.detail?.entityId);
  const el = { dataset: { id: "sensor.coop_feed_level" }, listeners: {}, addEventListener(t, fn) { this.listeners[t] = fn; } };
  card._bindTile(el);
  el.listeners.keydown({ key: "Enter", preventDefault() {}, repeat: false });
  assert.deepEqual(events, ["sensor.coop_feed_level"]);
});

test("mini card: the chips, the low levels flagged, and the zoom to the full card", async () => {
  const card = await make("chicken-coop-mini-card", AREA, makeHass({ now: NOW, water: 12 }));
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-low bn">/);
  assert.match(html, /title="Open"/);
  assert.match(html, /title="4 laid"/);
  assert.match(html, /class="r warn"[^>]*title="Water 12 %"/);
  assert.doesNotMatch(html, /title="Feed /, "the feed is fine");
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="grid"/);
});

test("mini card: illustration false is the plain compact header", async () => {
  const card = await make("chicken-coop-mini-card", { ...AREA, illustration: false });
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="banner/);
  assert.match(card.shadowRoot.innerHTML, /class="mini"/);
});

test("the banner: the door slides up, the eggs in the basket, the hens out by day and shut in by night", async () => {
  const day = await make("chicken-coop-card", AREA);
  let html = day.shadowRoot.innerHTML;
  assert.match(html, /class="door" x="99" y="40\.0"/, "open: up in its rails");
  assert.equal((html.match(/class="head"><animateTransform/g) || []).length, 2, "two hens pecking");
  assert.equal((html.match(/rx="2.4" ry="3"/g) || []).length, 4, "four eggs in the basket");
  const night = await make("chicken-coop-card", { ...AREA, illustration_theme: "night", animations: false }, makeHass({ now: NOW, door: "closed", position: 0, eggs: 9 }));
  html = night.shadowRoot.innerHTML;
  assert.match(html, /class="banner night"/);
  assert.match(html, /class="door" x="99" y="54\.0"/, "closed");
  assert.doesNotMatch(html, /#9a5f30|#ebe6da/, "no hen outside");
  assert.equal((html.match(/rx="2.4" ry="3"/g) || []).length, 6, "the basket holds six at most");
  const moving = await make("chicken-coop-card", AREA, makeHass({ now: NOW, door: "closing", position: 60 }));
  assert.match(moving.shadowRoot.innerHTML, /<animate attributeName="y" values="40\.0;54\.0"/);
});

test("every language has every text of the card, plurals included", () => {
  const en = Object.keys(cc.CC_I18N.en).sort();
  for (const [lang, table] of Object.entries(cc.CC_I18N)) {
    const keys = Object.keys(table);
    for (const k of en) if (!k.match(/_(few|two|zero)$/)) assert.ok(keys.includes(k), `${lang}.${k}`);
    for (const k of keys) assert.ok(k in cc.CC_I18N.en || /_(few|two|zero)$/.test(k), `${lang}.${k} is not an English key`);
  }
  assert.equal(Object.keys(cc.CC_I18N).length, 22);
});

test("plurals: Russian, Slovenian and Latvian eggs", async () => {
  const hass = makeHass({ now: NOW });
  const ru = await make("chicken-coop-card", { ...AREA, language: "ru" }, hass);
  assert.equal(ru._tn("eggs_total", 1), "1 яйцо");
  assert.equal(ru._tn("eggs_total", 3), "3 яйца");
  assert.equal(ru._tn("eggs_total", 5), "5 яиц");
  const sl = await make("chicken-coop-card", { ...AREA, language: "sl" }, hass);
  assert.equal(sl._tn("eggs_total", 2), "2 jajci");
  assert.equal(sl._tn("eggs_total", 3), "3 jajca");
  const lv = await make("chicken-coop-card", { ...AREA, language: "lv" }, hass);
  assert.equal(lv._tn("eggs_total", 0), "0 olu");
});

test("the editors: every option of the card, the mini card's zoom", () => {
  const Editor = cc.customElements.get("chicken-coop-card-editor");
  const ed = new Editor();
  ed.setConfig({ area: "coop" });
  ed.hass = makeHass({ now: NOW });
  const names = (schema) => schema.flatMap((s) => (s.schema ? names(s.schema) : [s.name]));
  const fields = names(ed._form.schema);
  for (const f of ["area", "door", "eggs", "feed", "water", "temperature", "hens", "close_at", "low_level", "show_eggs_week", "illustration_theme", "language"]) assert.ok(fields.includes(f), f);
  assert.ok(!fields.includes("zoom"));
  const Mini = cc.customElements.get("chicken-coop-mini-card-editor");
  const mi = new Mini();
  mi.setConfig({});
  mi.hass = makeHass({ now: NOW });
  assert.ok(names(mi._form.schema).includes("zoom"));
});
