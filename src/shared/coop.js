// ── Coop ─────────────────────────────────────────────────────────────────────
// The coop's entities (each role from the config, else found in the area or by name), the door's opening, the times
// read from entities, and the Intl formats.
// The words that make an entity the coop's, when the card has no `area` (any language the home may use).
export const CC_COOP = /coop|chicken|hen(s)?\b|poulailler|poule|huhn|hühner|gallin|pollaio|kippen|galinh|kurnik|kokoš|kokos|kycklin|høn|tyúk|slepač|kurník|кур|кокош|κοτ/i;
export const CC_ROLES = {
  door: /door|porte|trappe|hatch|pop.?hole|tür|klappe|puerta|porta|deur|luik|drzwi|vrata|dvere|dveře|dør|dörr|ajtó|durvis|двер|врат|πόρτ/i,
  eggs: /egg|œuf|oeuf|\bei(er)?\b|huevo|uov|eieren|ovo|jaj|jaj|jaj|ou[aă]|æg|ägg|tojás|vajc|vejc|jajc|ol[aā]|яй|яј|jaj|αυγ/i,
  feed: /feed|food|grain|nourri|aliment|mangeoire|futter|pienso|comida|mangime|voer|ração|pasza|hrana|krmivo|foder|tak[aá]rm|barība|корм|храна|τροφ/i,
  water: /water|eau|abreuv|drinker|wasser|tr[aä]nke|agua|bebedero|acqua|abbeverat|drinkbak|água|bebedouro|wod|poidło|vod|apă|adăp|vand|vatten|víz|ūden|вод|вoд|νερ/i,
  hens: /hens|chickens|poules|hühner|gallinas|galline|kippen|galinhas|kury|kokoši|kokošky|slepice|høns|höns|tyúkok|vistas|кур|кокош|κότες/i,
};
export const ccLabel = (hass, id) => `${id} ${hass.states[id]?.attributes?.friendly_name || ""}`;
// The area of an entity: its own, else its device's.
export const ccAreaOf = (hass, id) => {
  const e = hass.entities?.[id];
  return e?.area_id || hass.devices?.[e?.device_id]?.area_id || null;
};

export const ccNum = (st) => {
  if (!st || ["unavailable", "unknown", ""].includes(st.state)) return null;
  const v = Number(st.state);
  return Number.isFinite(v) ? v : null;
};

// The coop's entities: each role set in the config, else found in `area` (by its domain and its name), else in the
// whole home among the entities named after the coop.
export const ccEntities = (hass, c) => {
  const ids = Object.keys(hass.states || {});
  const mine = c.area ? ids.filter((id) => ccAreaOf(hass, id) === c.area) : ids.filter((id) => CC_COOP.test(ccLabel(hass, id)));
  const pick = (domains, re, test = () => true) =>
    mine.find((id) => domains.includes(id.split(".")[0]) && (!re || re.test(ccLabel(hass, id))) && test(hass.states[id]));
  const pct = (st) => String(st?.attributes?.unit_of_measurement ?? "").trim() === "%";
  const cls = (st) => st?.attributes?.device_class;
  const door =
    c.door ||
    pick(["cover"], null, (st) => ["door", "gate", "garage", "shutter", undefined].includes(cls(st))) ||
    pick(["switch", "lock", "binary_sensor"], CC_ROLES.door, (st) => cls(st) !== "battery");
  return {
    door,
    eggs: c.eggs || pick(["counter", "input_number", "number", "sensor"], CC_ROLES.eggs, (st) => !pct(st)),
    feed: c.feed || pick(["sensor"], CC_ROLES.feed, pct),
    water: c.water || pick(["sensor"], CC_ROLES.water, (st) => pct(st) && cls(st) !== "humidity" && cls(st) !== "moisture"),
    temperature: c.temperature || pick(["sensor"], null, (st) => cls(st) === "temperature"),
    hens: c.hens || pick(["sensor", "counter", "input_number"], CC_ROLES.hens, (st) => !pct(st) && cls(st) !== "temperature"),
  };
};

// The door's opening (0 closed – 1 open) and whether it is moving, from a cover, a switch, a lock or a sensor.
export const ccDoor = (st, id) => {
  if (!st || ["unavailable", "unknown"].includes(st.state)) return null;
  const domain = id.split(".")[0];
  const s = st.state;
  if (domain === "cover") {
    const pos = Number(st.attributes?.current_position);
    const open = Number.isFinite(pos) ? pos / 100 : s === "closed" ? 0 : 1;
    return { open, moving: s === "opening" || s === "closing" ? s : null };
  }
  if (domain === "lock") return { open: s === "locked" || s === "locking" ? 0 : 1, moving: s === "unlocking" ? "opening" : s === "locking" ? "closing" : null };
  return { open: s === "on" || s === "open" ? 1 : 0, moving: null };
};

// The Intl formats, made once per language and options (a render formats many numbers).
export const ccIntlCache = new Map();
export const ccIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!ccIntlCache.has(key)) ccIntlCache.set(key, new Kind(lang, opts));
  return ccIntlCache.get(key);
};

// A time read from an entity: a timestamp sensor, or an input_datetime (today at its time).
export const ccTimeOf = (st, now) => {
  if (!st || ["unavailable", "unknown", ""].includes(st.state)) return null;
  const a = st.attributes || {};
  if (a.has_date === false || (a.hour != null && !a.year)) {
    const d = new Date(now);
    d.setHours(Number(a.hour) || 0, Number(a.minute) || 0, 0, 0);
    return d.getTime();
  }
  const t = new Date(st.state).getTime();
  return Number.isFinite(t) ? t : null;
};
