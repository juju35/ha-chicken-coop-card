/**
 * chicken-coop-card / chicken-coop-mini-card: a chicken coop, illustrated. The automatic pop-hole door, the eggs laid
 * today and over the week, the feed and water levels, the temperature inside and the time the door closes at sunset.
 * https://github.com/juju35/ha-chicken-coop-card
 */

// The eggs of the last 7 days and the levels are fetched again every hour.
const CC_REFRESH = 60 * 60 * 1000;
const CC_DAY = 24 * 3.6e6;
// One loop of the banner's animations (s): a hen pecks twice, a moving door slides once.
const CC_LOOP = 2.4;
// The eggs drawn in the basket of the banner, at most.
const CC_BASKET = 6;
// Below this share a level is red (the warning level, `low_level`, is amber).
const CC_EMPTY = 10;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80, drawn to the banner's right edge, over the sky and the hills. A plank coop
// with its shingle roof on four legs, its window and its nest box; the automatic pop-hole door slides up in its rails
// (`open`, 0–1), its motor box beside it, the ramp down to the straw; the wire run with its feeder and drinker; the hens
// out by day (they peck when animated), shut in by night when the window is lit; the basket holding today's eggs.
const ccHen = (x, y, { flip = false, brown = false, peck = false }) => {
  const [col, wing, tail] = brown ? ["#b4733e", "#9a5f30", "#5a3a1e"] : ["#fbfaf6", "#ebe6da", "#e3ddcf"];
  const bob = peck ? `<animateTransform attributeName="transform" type="rotate" values="0 3 -9;0 3 -9;34 3 -9;0 3 -9;0 3 -9;34 3 -9;0 3 -9" keyTimes="0;.2;.3;.4;.6;.7;.8" dur="${CC_LOOP}s" repeatCount="indefinite"/>` : "";
  return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">
    <ellipse cx="0" cy="8.6" rx="9" ry="1.6" fill="#1d2a1a" opacity=".2"/>
    <path d="M-9 -4 Q-13 -12 -8 -14 Q-6 -9 -4 -8 Z" fill="${tail}"/>
    <path d="M-9 -5 Q-10 2 -2 3 Q6 4 8 -2 Q9 -8 6 -11 Q3 -9 0 -9 Q-6 -10 -9 -5 Z" fill="${col}"/>
    <path d="M-6 -4 Q-1 -7 3 -3 Q0 1 -5 0 Z" fill="${wing}"/>
    <g class="head">${bob}<circle cx="6" cy="-12" r="3.6" fill="${col}"/><path d="M4.5 -15.5 q1 -2.5 2 -.6 q1 -2 2 .2 q.6 1.6 -1 1.8 Z" fill="#d6463e"/>
      <path d="M9.4 -12.4 l3 1 -3 .9 Z" fill="#e9a23a"/><path d="M8.6 -10.4 q.6 2 -.6 2.2 q-.8 -1 .6 -2.2 Z" fill="#d6463e"/><circle cx="7" cy="-12.6" r=".7" fill="#2b2b2b"/></g>
    <path d="M-1 3 v4 l-1.5 1 M2 3 v4 l1.5 1" stroke="#e9a23a" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`;
};

const ccScene = ({ night, open, moving, eggs, animate, uid }) => {
  const o = open == null ? 0 : Math.min(1, Math.max(0, open));
  // The door's panel: 14 px, down over the opening (y 54) when closed, up in its rails (y 40) when open.
  const doorY = (v) => (54 - 14 * v).toFixed(1);
  const slide =
    animate && moving
      ? `<animate attributeName="y" values="${moving === "opening" ? `${doorY(0)};${doorY(1)}` : `${doorY(1)};${doorY(0)}`}" dur="${CC_LOOP}s" repeatCount="indefinite"/>`
      : "";
  const tree = `<g transform="translate(214 80) scale(.85)"><path d="M-2 0 L-1.5 -20 Q0 -24 1.5 -20 L2 0 Z" fill="#7a5a3c"/><path d="M0 -14 l-6 -6 M0 -17 l5 -5" stroke="#7a5a3c" stroke-width="1.4"/>
    <circle cx="-7" cy="-24" r="8" fill="#6aa258"/><circle cx="6" cy="-26" r="8.5" fill="#79b265"/><circle cx="0" cy="-33" r="9" fill="#86bd70"/><circle cx="-3" cy="-36" r="4" fill="#9bcb84" opacity=".8"/></g>`;
  const mesh = `<pattern id="cc${uid}m" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 2 L2 0 L4 2 L2 4 Z" fill="none" stroke="#9aa3ad" stroke-width=".35"/></pattern>`;
  const planks = [42, 46, 50, 54, 58, 62, 66].map((y) => `<line x1="56" y1="${y}" x2="132" y2="${y}" stroke="#93402f" stroke-width=".6"/>`).join("");
  const straw = Array.from({ length: 57 }, (_, i) => 30 + i * 3).map((x) => `<path d="M${x} 80 l${(x % 5) - 2} -2" stroke="#d9b860" stroke-width=".8"/>`).join("");
  const n = Math.max(0, Math.min(CC_BASKET, Math.round(eggs || 0)));
  const spots = [[200, 76], [205, 75.6], [210, 76], [202.5, 73], [207.5, 73], [205, 70.4]];
  const basketEggs = spots
    .slice(0, n)
    .map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3" fill="${i % 2 ? "#fbfaf6" : "#f3e3c2"}" stroke="#d8c8a6" stroke-width=".3"/>`)
    .join("");
  const hens = night ? "" : ccHen(24, 72, { peck: animate }) + ccHen(146, 72, { flip: true, brown: true, peck: animate });
  const base = `
    <defs>${mesh}<linearGradient id="cc${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9634f"/><stop offset="1" stop-color="#a84b3a"/></linearGradient>
      <linearGradient id="cc${uid}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d4a42"/><stop offset="1" stop-color="#463630"/></linearGradient></defs>
    ${tree}
    <rect x="132" y="44" width="56" height="36" fill="#f5f2ea" opacity=".25"/><rect x="132" y="44" width="56" height="36" fill="url(#cc${uid}m)"/>
    <path d="M132 44 H188 V80 M132 44 V80" stroke="#8a6a46" stroke-width="2" fill="none"/><path d="M160 44 V80" stroke="#8a6a46" stroke-width="1.4"/>
    <rect x="56" y="38" width="76" height="30" fill="url(#cc${uid}w)"/>${planks}
    <path d="M56 38 H132 M56 68 H132 M56 38 V68 M132 38 V68 M94 38 V68" stroke="#f1e7d6" stroke-width="1.6"/>
    <path d="M50 39 L94 16 L138 39 Z" fill="url(#cc${uid}r)"/>
    <path d="M60 34 H128 M68 29.5 H120 M76 25 H112 M84 20.6 H104" stroke="#3a2c27" stroke-width=".6"/><rect x="48" y="38.4" width="92" height="2" fill="#f1e7d6"/>
    <rect x="60" y="68" width="3.5" height="12" fill="#7a5a3c"/><rect x="124" y="68" width="3.5" height="12" fill="#7a5a3c"/>
    <rect x="42" y="46" width="14" height="14" fill="#b4573f"/><path d="M40 46 L56 42 V46 Z" fill="#463630"/>
    <rect x="99" y="54" width="14" height="14" rx="1" fill="#2e2320"/>
    <path d="M98.4 40 V68 M113.6 40 V68" stroke="#7b8794" stroke-width="1.2"/>
    <rect class="door" x="99" y="${doorY(o)}" width="14" height="14" fill="#d9d2c3" stroke="#a89f8f" stroke-width=".5">${slide}</rect>
    <rect x="115.5" y="41" width="6" height="5" rx="1" fill="#4a4f58"/><circle cx="118.5" cy="43.5" r=".9" fill="#5fd068"/>
    <path d="M99 68 L84 80 H90 L105 68 Z" fill="#b48a5a"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${100 - i * 3} ${(68.8 + i * 2.4).toFixed(1)} h5" stroke="#8a6a46" stroke-width=".7"/>`).join("")}
    <rect x="70" y="46" width="14" height="11" fill="#f3e3c2" stroke="#f1e7d6" stroke-width="1.4"/><path d="M77 46 V57 M70 51.5 H84" stroke="#f1e7d6" stroke-width="1"/>
    <rect x="166" y="70" width="8" height="10" rx="1" fill="#c8ced6"/><ellipse cx="170" cy="79.5" rx="6" ry="1.4" fill="#a9b2bd"/>
    <path d="M178 80 Q178 73 182 73 Q186 73 186 80 Z" fill="#e5e9ee"/><rect x="176" y="79" width="12" height="1.6" rx=".8" fill="#4f9bd6"/>
    ${straw}${hens}
    <path d="M196 76 H214 L212 80 H198 Z" fill="#b48a5a"/>${basketEggs}<path d="M195.5 76 H214.5" stroke="#8a6a46" stroke-width="1.2"/>
    <path d="M196 76 Q205 68 214 76" stroke="#8a6a46" stroke-width="1" fill="none"/>`;
  const dim = night ? `<rect width="230" height="80" fill="#0b1426" opacity=".42"/>` : "";
  const lit = night ? `<rect x="70" y="46" width="14" height="11" fill="#ffd27a" opacity=".7"/><circle cx="118.5" cy="43.5" r=".9" fill="#5fd068"/>` : "";
  return base + dim + lit;
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const ccTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const ccPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? ccTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (ccTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// The colour of each state, as the tiles' and the pill's `--c` / `--t`.
const CC_COLORS = { green: "var(--rc-ok)", amber: "#e8590c", blue: "#1c7ed6", cyan: "#1098ad", red: "var(--rc-alert)", grey: "var(--rc-idle)" };

// ── Card ─────────────────────────────────────────────────────────────────────
class ChickenCoopCard extends RcCard {
  static tag = "chicken-coop-card";
  static i18n = CC_I18N;
  static defaults = { illustration: true, illustration_theme: "auto", show_subtitle: true, show_eggs_week: true, animations: true, low_level: 20, close_grace: 30 };

  // The coop of the home: its door, found by name.
  static getStubConfig(hass) {
    const door = hass ? ccEntities(hass, {}).door : undefined;
    return door ? { door } : {};
  }

  getCardSize() {
    return 5;
  }

  constructor() {
    super();
    // A click anywhere else folds the eggs of the week back.
    this._onFold = (ev) => {
      if (this._eggsOpen && rcOutside(this, ev)) this._fold(false);
    };
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), CC_REFRESH);
    this._folder ??= watchOutside(this, this._onFold);
    this._folder.on();
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    this._folder?.off();
    // Shown again later: the section comes back folded.
    this._eggsOpen = false;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  _fold(open) {
    this._eggsOpen = open;
    this._sig = null;
    this._render();
  }

  // The coop's entities, looked for again only when the config or the registries change.
  _ids() {
    const h = this._hass;
    return rcMemo((this._memo ||= {}), "ids", [this._config, h.entities, h.devices, Object.keys(h.states).length], () => ccEntities(h, this._config));
  }

  // The eggs of each of the last 7 days: the daily maximum of the eggs entity, from the recorder's daily statistics
  // (a sensor with a state class), else from its history (a counter or an input_number).
  async _fetch() {
    const h = this._hass;
    const id = this._ids().eggs;
    if (!h?.callWS || !id || this._busy || this._config.show_eggs_week === false) return;
    this._busy = true;
    const now = Date.now();
    const tz = rcZone(h);
    const range = { start_time: new Date(rcDayStart(now, tz, -6)).toISOString(), end_time: new Date(now).toISOString() };
    let days = [];
    try {
      const r = await h.callWS({ type: "recorder/statistics_during_period", ...range, statistic_ids: [id], period: "day", types: ["max"] }).catch(() => null);
      days = (r?.[id] || [])
        .map((x) => ({ t: typeof x.start === "number" ? x.start : new Date(x.start).getTime(), n: Number(x.max) }))
        .filter((x) => Number.isFinite(x.n));
      if (!days.length) {
        const hist = await h.callWS({ type: "history/history_during_period", ...range, entity_ids: [id], minimal_response: true, no_attributes: true }).catch(() => null);
        const max = new Map();
        for (const p of hist?.[id] || []) {
          const v = Number(p.s ?? p.state);
          const t = p.lu != null ? p.lu * 1000 : Date.parse(p.last_updated ?? p.last_changed);
          if (!Number.isFinite(v) || !Number.isFinite(t)) continue;
          const d = rcDayStart(t, tz);
          max.set(d, Math.max(max.get(d) ?? 0, v));
        }
        days = [...max].map(([t, n]) => ({ t, n }));
      }
    } finally {
      this._busy = false;
    }
    this._ws = { id, days, day: rcDayStart(now, tz) };
    this._sig = null;
    this._render();
  }

  _fmt(v, digits) {
    try {
      return ccIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  _time(t) {
    try {
      const h = this._hass?.locale?.time_format;
      return ccIntl(Intl.DateTimeFormat, this._lang(), { hour: "2-digit", minute: "2-digit", ...(h === "12" ? { hour12: true } : h === "24" ? { hour12: false } : {}), timeZone: rcZone(this._hass) }).format(new Date(t));
    } catch {
      return new Date(t).toTimeString().slice(0, 5);
    }
  }

  // "2 h 40" or "40 min".
  _dur(ms) {
    const m = Math.max(0, Math.round(ms / 60000));
    if (m < 60) return this._t("dur_m", { m: this._fmt(m, 0) });
    return this._t("dur_hm", { h: this._fmt(Math.floor(m / 60), 0), m: String(m % 60).padStart(2, "0") });
  }

  // The door, the eggs, the levels, the temperature and the sun.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const ids = this._ids();
    const now = Date.now();
    const ws = this._ws;
    if (ids.eggs && h.callWS && !this._busy && c.show_eggs_week !== false && (!ws || ws.id !== ids.eggs || ws.day !== rcDayStart(now, rcZone(h)))) this._fetch();
    const st = (id) => (id ? h.states[id] : undefined);
    const door = ids.door ? ccDoor(st(ids.door), ids.door) : null;
    const sun = h.states["sun.sun"];
    const below = sun ? sun.state === "below_horizon" : null;
    const tz = rcZone(h);
    const setting = ccTimeOf(st(c.close_at), now, tz) ?? ccTimeOf(sun && { state: sun.attributes?.next_setting }, now, tz);
    const rising = ccTimeOf(sun && { state: sun.attributes?.next_rising }, now, tz);
    const grace = Math.max(0, Number(c.close_grace ?? 30)) * 60000;
    const lastClose = ccLastClose({ closeSt: c.close_at ? st(c.close_at) : null, sun, now, tz });
    // Night: the sun is down, or the closing time of the day has passed.
    const night = below ?? (setting != null && setting <= now);
    const level = (id) => {
      const v = ccNum(st(id));
      return v == null ? null : Math.min(100, Math.max(0, v));
    };
    const feed = level(ids.feed);
    const water = level(ids.water);
    const low = Number(c.low_level ?? 20);
    const eggsSt = st(ids.eggs);
    const eggs = ccNum(eggsSt);
    const temp = ccNum(st(ids.temperature));
    const tempUnit = st(ids.temperature)?.attributes?.unit_of_measurement || "°C";
    const hens = ccNum(st(ids.hens));
    let state;
    if (!ids.door && !ids.eggs && !ids.feed && !ids.water) state = "none";
    else if (ids.door && !door) state = "offline";
    else if (door && !door.moving && ccOverdue({ open: door.open > 0, lastClose, grace, now, below: !!below, rising, tz })) state = "night_open";
    else if ((feed != null && feed <= low) || (water != null && water <= low)) state = "low";
    else if (door?.moving) state = door.moving;
    else if (door) state = door.open > 0 ? "open" : "closed";
    else state = "closed";
    const days = ws && ws.id === ids.eggs ? ws.days : [];
    return {
      none: state === "none",
      state,
      ids,
      door,
      night,
      setting,
      rising,
      feed,
      water,
      low,
      eggs,
      counter: ["counter", "input_number"].includes(ids.eggs?.split(".")[0]),
      temp,
      tempUnit,
      hens,
      days,
      now,
      name: c.title || this._t("title"),
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // Unique per card: the SVG ids of several cards on one page never clash.
  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  _status(m) {
    if (m.state === "low") return this._t(m.feed != null && m.feed <= m.low ? "st_feed_low" : "st_water_low");
    return this._t(`st_${m.state === "none" ? "offline" : m.state}`);
  }

  // The door, as a word, with the time it closes or opens next.
  _doorText(m) {
    if (!m.door) return this._t("st_offline");
    if (m.door.moving) return this._t(`door_${m.door.moving}`);
    if (m.door.open > 0) return m.setting != null && !m.night ? this._t("door_open_closes", { t: this._time(m.setting) }) : this._t("door_open");
    return m.rising != null && m.night ? this._t("door_closed_opens", { t: this._time(m.rising) }) : this._t("door_closed");
  }

  _sub(m) {
    if (m.none || m.state === "offline") return "";
    if (m.door?.open > 0 && m.setting != null && !m.night) return this._t(this._config.close_at ? "sub_closes_at" : "sub_closes", { t: this._time(m.setting) });
    if (m.night && m.rising != null) return this._t("sub_opens", { t: this._time(m.rising) });
    return this._t(m.door?.open > 0 ? "sub_open" : "sub_closed");
  }

  // The illustrated header: the badge (the coop's icon, in the state's colour), the title and `sub` over the sky at the
  // left, the coop at the right, a 10 px strip of grass and straw edge to edge.
  _banner(m, sub, pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    const scene = ccScene({ night, open: m.door?.open ?? 0, moving: m.door?.moving, eggs: m.eggs, animate: this._animate(), uid: this._id() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <svg class="hills" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 Q40 2 90 8 T190 4 T290 7 T400 2 V26 H0 Z"/><path class="h2" d="M0 18 Q60 10 130 15 T260 13 T400 14 V26 H0 Z"/></svg>
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge"><ha-icon icon="mdi:bird"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="0 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see ccPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      ccPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  _levelColor(v, low) {
    return v <= CC_EMPTY ? "red" : v <= low ? "amber" : "green";
  }

  // The tiles: the door, the eggs of the day, the feed and the water, the temperature inside, the next sunset (or
  // sunrise) and the hens, each only when the coop has it.
  _tileList(m) {
    const out = [];
    const tile = (id, icon, name, state, color) => out.push({ id, icon, name, state, color });
    if (m.ids.door) {
      const color = !m.door ? "grey" : m.state === "night_open" ? "red" : m.door.moving ? "amber" : m.door.open > 0 ? "blue" : "green";
      tile(m.ids.door, m.door?.open > 0 ? "mdi:door-sliding-open" : "mdi:door-sliding", this._t("t_door"), this._doorText(m), color);
    }
    if (m.ids.eggs) tile(m.ids.eggs, "mdi:egg", this._t("t_eggs"), m.eggs == null ? "—" : this._tn("eggs", m.eggs, { n: this._fmt(m.eggs, 0) }), m.eggs == null ? "grey" : "amber");
    if (m.ids.feed) tile(m.ids.feed, "mdi:grain", this._t("t_feed"), m.feed == null ? "—" : `${this._fmt(m.feed, 0)} %`, m.feed == null ? "grey" : this._levelColor(m.feed, m.low));
    if (m.ids.water) tile(m.ids.water, "mdi:cup-water", this._t("t_water"), m.water == null ? "—" : `${this._fmt(m.water, 0)} %`, m.water == null ? "grey" : this._levelColor(m.water, m.low));
    if (m.ids.temperature) {
      const t = m.temp;
      const cold = t != null && (m.tempUnit.includes("F") ? t < 41 : t < 5);
      const hot = t != null && (m.tempUnit.includes("F") ? t > 86 : t > 30);
      tile(m.ids.temperature, "mdi:home-thermometer", this._t("t_inside"), t == null ? "—" : `${this._fmt(t, 1)} ${m.tempUnit}`, t == null ? "grey" : cold ? "cyan" : hot ? "red" : "green");
    }
    const next = m.night ? m.rising : m.setting;
    if (next != null && next > m.now) tile(this._config.close_at && !m.night ? this._config.close_at : "sun.sun", m.night ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down", this._t(m.night ? "t_sunrise" : "t_sunset"), this._t("in_time", { t: this._dur(next - m.now) }), "grey");
    if (m.ids.hens && m.hens != null) tile(m.ids.hens, "mdi:bird", this._t("t_hens"), this._fmt(m.hens, 0), "green");
    return out;
  }

  _tilesHtml(list) {
    return list
      .map(
        (t) => `<button class="tile ct" data-id="${rcEsc(t.id)}" style="--t:${CC_COLORS[t.color]}"><span class="ic"><ha-icon icon="${t.icon}"></ha-icon></span>
          <span class="txt"><span class="name">${rcEsc(t.name)}</span><span class="state">${rcEsc(t.state)}</span></span><span class="tdot"></span></button>`,
      )
      .join("");
  }

  // The eggs of the last 7 days (today last, highlighted), folded under its title until opened.
  _eggsWeek(m) {
    if (this._config.show_eggs_week === false || !m.ids.eggs || m.days.length < 2) return "";
    const tz = rcZone(this._hass);
    const days = Array.from({ length: 7 }, (_, i) => {
      const t = rcDayStart(m.now, tz, i - 6);
      const d = m.days.find((x) => Math.abs(x.t - t) < CC_DAY / 2);
      return { t, n: i === 6 && m.eggs != null ? Math.max(m.eggs, d?.n ?? 0) : (d?.n ?? 0) };
    });
    const total = days.reduce((s, d) => s + d.n, 0);
    const max = Math.max(1, ...days.map((d) => d.n));
    const day = (t) => {
      try {
        return ccIntl(Intl.DateTimeFormat, this._lang(), { weekday: "narrow", timeZone: tz }).format(new Date(t));
      } catch {
        return "";
      }
    };
    const open = !!this._eggsOpen;
    const bars = days
      .map(
        (d, i) =>
          `<span class="eb${i === 6 ? " now" : ""}" title="${rcEsc(`${day(d.t)} · ${this._tn("eggs", d.n, { n: this._fmt(d.n, 0) })}`)}"><span class="ebv"><span style="height:${Math.max(6, Math.round((d.n / max) * 100))}%"></span></span><span class="ebl">${rcEsc(day(d.t))}</span></span>`,
      )
      .join("");
    return `<div class="fold${open ? " open" : ""}">
      <button class="fh" aria-expanded="${open}"><ha-icon icon="${open ? "mdi:chevron-down" : "mdi:chevron-right"}"></ha-icon><span class="sec">${rcEsc(this._t("eggs_week"))}</span><span class="tot">${rcEsc(this._tn("eggs_total", total, { n: this._fmt(total, 0) }))}</span></button>
      ${open ? `<div class="ebs">${bars}</div>` : ""}
    </div>`;
  }

  // The buttons: open or close the door (a cover, a switch or a lock), one more egg (a counter or an input_number).
  _actions(m) {
    const b = [];
    const domain = m.ids.door?.split(".")[0];
    if (m.door && ["cover", "switch", "lock"].includes(domain)) {
      const close = m.door.moving === "opening" || (m.door.open > 0 && m.door.moving !== "closing");
      b.push(`<button class="act" data-act="door" data-close="${close}"><ha-icon icon="${close ? "mdi:door-sliding" : "mdi:door-sliding-open"}"></ha-icon><span>${rcEsc(this._t(close ? "a_close" : "a_open"))}</span></button>`);
    }
    if (m.counter && m.eggs != null) b.push(`<button class="act" data-act="egg"><ha-icon icon="mdi:egg"></ha-icon><span>${rcEsc(this._t("a_egg"))}</span></button>`);
    return b.length ? `<div class="acts">${b.join("")}</div>` : "";
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    const parts = [m.state, m.ids, m.door, m.night, m.feed, m.water, m.eggs, m.temp, m.hens, m.days, Math.floor(m.now / 60000), this._eggsOpen, this._night(), this._dark()];
    if (!this._changed(parts)) return;
    this._m = m;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${rcEsc(sub)}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="mdi:bird"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none || m.state === "offline") {
      this._after = "";
      this._items = [];
      if (this._paint(m.state, `${head}<div class="box hint">${rcEsc(this._t(m.none ? "no_coop" : "st_offline"))}</div>`, "", dk)) this._fitPill();
      return;
    }
    this._after = this._eggsWeek(m) + this._actions(m);
    // The tiles, as the base card's items (its _paint binds each tile with its item).
    this._items = this._tileList(m);
    if (this._paint(m.state, head, this._tilesHtml(this._items), dk)) this._fitPill();
  }

  _afterGrid() {
    return this._after || "";
  }

  // Every tile and the readings open their details; the buttons call their service; the eggs' title folds.
  _bindTile(el) {
    this._bindPress(el, { onTap: () => rcMoreInfo(this, el.dataset.id), onHold: () => rcMoreInfo(this, el.dataset.id) });
  }

  _bindAfter(root) {
    root.querySelector(".fh")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._fold(!this._eggsOpen);
    });
    for (const b of root.querySelectorAll(".act")) b.addEventListener("click", (ev) => this._act(ev, b.dataset.act, b.dataset.close === "true"));
  }

  _act(ev, act, close) {
    ev.stopPropagation();
    const ids = this._m?.ids || this._ids();
    if (act === "egg") {
      const domain = ids.eggs.split(".")[0];
      rcCall(this._hass, domain, "increment", { entity_id: ids.eggs });
      return;
    }
    const domain = ids.door.split(".")[0];
    const service = { cover: close ? "close_cover" : "open_cover", switch: close ? "turn_off" : "turn_on", lock: close ? "lock" : "unlock" }[domain];
    rcCall(this._hass, domain, service, { entity_id: ids.door });
  }

  static styles = `
    ha-card.lvl-closed { --c: var(--rc-ok); }
    ha-card.lvl-open { --c: #1c7ed6; }
    ha-card.lvl-opening, ha-card.lvl-closing, ha-card.lvl-low { --c: #e8590c; }
    ha-card.lvl-night_open { --c: var(--rc-alert); }
    ha-card.lvl-offline, ha-card.lvl-none { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .box { margin-top: 10px; border-radius: 10px; padding: 10px 12px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .hint { font-size: 13px; color: var(--secondary-text-color); }
    .grid { margin-top: 12px; gap: 8px; }
    .tile.ct { min-height: 52px; padding: 8px 22px 8px 8px; gap: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); border-color: transparent; }
    .tile.ct:hover { background: color-mix(in srgb, var(--t) 8%, var(--secondary-background-color, transparent)); }
    .tile.ct .ic { width: 32px; height: 32px; }
    .tile.ct .ic ha-icon { --mdc-icon-size: 18px; }
    .tile.ct .name { font-size: 13px; }
    .tile.ct .state { font-size: 12px; font-weight: 500; color: color-mix(in srgb, var(--t) 70%, var(--primary-text-color)); }
    .tdot { position: absolute; top: 8px; right: 8px; width: 8px; height: 8px; border-radius: 50%; background: var(--t); }
    .fold { margin-top: 12px; }
    .fh { all: unset; cursor: pointer; display: flex; align-items: center; gap: 4px; width: 100%; box-sizing: border-box; padding: 2px 0; }
    .fh:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; border-radius: 4px; }
    .fh ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
    .sec { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
    .tot { margin-left: auto; font-size: 12px; font-weight: 600; color: color-mix(in srgb, #e8590c 75%, var(--primary-text-color)); }
    .ebs { display: flex; gap: 4px; margin-top: 8px; }
    .eb { flex: 1 1 0; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
    .ebv { width: 100%; height: 46px; display: flex; align-items: flex-end; }
    .ebv > span { display: block; width: 100%; border-radius: 4px 4px 2px 2px; background: color-mix(in srgb, #e8590c 35%, transparent); }
    .eb.now .ebv > span { background: #e8590c; }
    .ebl { font-size: 11px; color: var(--secondary-text-color); }
    .acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .act { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 14px; border-radius: 999px; box-sizing: border-box;
           font-size: 13px; font-weight: 500; color: var(--primary-text-color); background: transparent;
           box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .act:hover { background: color-mix(in srgb, var(--c) 8%, transparent); }
    .act:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .act ha-icon { --mdc-icon-size: 18px; }
    /* Illustrated header (banner): 90 px, edge to edge, the title over the sky, the coop at the right, a 10 px strip of
       grass at the bottom. The badge's icon is in the state's colour, grey when idle, by day and night. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: linear-gradient(#cfe2f4, #f1f6fa);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(230px, 62%); }
    .banner.night { background: linear-gradient(#0d1729, #22344f); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .hills { position: absolute; left: 0; right: 0; bottom: 10px; width: 100%; height: 26px; fill: #cfe1c4; }
    .banner .hills .h2 { fill: #b9d6a8; }
    .banner.night .hills { fill: #1f3346; } .banner.night .hills .h2 { fill: #1a2c3c; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: #8fbf6a; box-shadow: inset 0 2px 0 #a6cf82; }
    .banner.night .ground { background: #2c4a33; box-shadow: inset 0 2px 0 #3a5c40; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see ccPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips over the sky. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(230px, 50%); }
    /* Narrower cards: the coop is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 172px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 130px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 80px; --sk: .5; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
    .banner .r.warn { color: color-mix(in srgb, #e8590c 60%, var(--bt)); background: color-mix(in srgb, #e8590c 18%, rgba(255,255,255,.7)); }
    .banner.night .r.warn { color: #ffd8bf; background: color-mix(in srgb, #e8590c 35%, rgba(10,20,40,.5)); }
    @media (prefers-reduced-motion: reduce) { .act, .fh { transition: none; } }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const ccSchema = (booleans) => (lang) => [
  { name: "area", selector: { area: {} } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "door", selector: { entity: { domain: ["cover", "switch", "lock", "binary_sensor"] } } },
  { name: "eggs", selector: { entity: { domain: ["sensor", "counter", "input_number", "number"] } } },
  { name: "feed", selector: { entity: { domain: "sensor" } } },
  { name: "water", selector: { entity: { domain: "sensor" } } },
  { name: "temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
  { name: "hens", selector: { entity: { domain: ["sensor", "counter", "input_number"] } } },
  { name: "close_at", selector: { entity: { domain: ["sensor", "input_datetime"] } } },
  { name: "close_grace", selector: { number: { min: 0, max: 180, step: 5, mode: "box", unit_of_measurement: "min" } } },
  { name: "low_level", selector: { number: { min: 0, max: 90, step: 5, mode: "box", unit_of_measurement: "%" } } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(CC_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(CC_I18N, lang, "language"),
];

const CC_HELPERS = ["area", "door", "eggs", "close_at", "close_grace", "low_level", "zoom", "language"];

const ChickenCoopCardEditor = rcEditor({
  card: ChickenCoopCard,
  helpers: CC_HELPERS,
  schema: ccSchema(["show_title", "show_subtitle", "illustration", "show_eggs_week", "animations"]),
});

rcRegister(ChickenCoopCard, ChickenCoopCardEditor, "Chicken Coop Card", "A chicken coop, illustrated: the automatic door, the eggs of the day and the week, the feed and water levels");

// ── Mini card ────────────────────────────────────────────────────────────────
// The coop's banner alone: the door, today's eggs, and the feed or the water when low, as chips; the zoom button opens
// the full card in place.
class ChickenCoopMiniCard extends rcMini(ChickenCoopCard, "chicken-coop-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    if (!this._changed(["mini", m.state, m.door, m.night, m.eggs, m.feed, m.water, Math.floor(m.now / 60000), night, this._dark()])) return;
    const status = this._status(m);
    const chip = (id, text, warn = false) => `<button class="r${warn ? " warn" : ""}" data-id="${rcEsc(id || "")}" title="${rcEsc(text)}"><span>${rcEsc(text)}</span></button>`;
    const chips = m.none
      ? chip("", this._t("no_coop"))
      : m.state === "offline"
        ? ""
        : [
            m.ids.door && m.door && chip(m.ids.door, this._t(m.door.moving ? `door_${m.door.moving}` : m.door.open > 0 ? "door_open" : "door_closed")),
            m.ids.eggs && m.eggs != null && chip(m.ids.eggs, this._tn("eggs", m.eggs, { n: this._fmt(m.eggs, 0) })),
            m.feed != null && m.feed <= m.low && chip(m.ids.feed, `${this._t("t_feed")} ${this._fmt(m.feed, 0)} %`, true),
            m.water != null && m.water <= m.low && chip(m.ids.water, `${this._t("t_water")} ${this._fmt(m.water, 0)} %`, true),
          ]
            .filter(Boolean)
            .join("");
    const c = this._config;
    const banner = c.illustration !== false;
    const drawn = banner
      ? this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, chips ? `<div class="rs">${chips}</div>` : "", m.none ? "" : status))
      : this._paintMini({ level: m.state, icon: "mdi:bird", status: m.none ? "" : status, chips, cls: this._dark() ? " dk" : "", bindChips: false, title: m.name });
    if (!drawn) return;
    const root = this.shadowRoot;
    if (banner && c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path);
    for (const el of root.querySelectorAll(".r[data-id]")) if (el.dataset.id) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id));
    this._fitPill();
  }
}

const ChickenCoopMiniCardEditor = rcEditor({
  card: ChickenCoopMiniCard,
  helpers: CC_HELPERS,
  schema: ccSchema(["show_title", "show_subtitle", "illustration", "show_eggs_week", "animations", "zoom"]),
});

rcRegister(ChickenCoopMiniCard, ChickenCoopMiniCardEditor, "Chicken Coop Mini Card", "The coop on one banner: the door, today's eggs and the low levels as chips, with a zoom to the full card");
