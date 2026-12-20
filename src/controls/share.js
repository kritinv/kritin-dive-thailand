// These are local game metres east and south of the site origin, with
// positive depth downward. They have no geographic or navigation meaning.
const turn = (a) => {
  const angle = Math.atan2(Math.sin(a), Math.cos(a));
  // Four decimal places round pi slightly beyond the angle wrap.
  return Math.abs(angle) > Math.PI - 0.00001 ? Math.PI : angle;
};
const decimal = (n, places = 3) => String(Number(n.toFixed(places)));
const fields = {
  month: [1, 12],
  visibility: [2, 50],
  current: [0, 1.2],
  direction: [0, 355],
  buoyancy: [-18, 18],
  particles: [0, 100],
  sun: [15, 100],
  fish: [0, 100],
};
const hosted = "https://kritin-dive-thailand.vercel.app/";
export function positionURL(base, state) {
  const {
    site,
    settings,
    seed,
    pos,
    boat,
    deck,
    heading,
    pitch,
    macro,
    third,
    light,
    orbit,
    lookDown,
    fishTime,
  } = state;
  const url = new URL(base.startsWith("file:") ? hosted : base);
  url.search = "";
  url.hash = "";
  const q = url.searchParams;
  q.set("site", site.name);
  q.set("seed", String(seed));
  q.set("view", third ? "third" : "first");
  const vector = (...values) => values.map((x) => decimal(x, 4)).join(",");
  q.set("boat", vector(boat[0], boat[1], turn(boat[2])));
  if (deck) {
    q.set("deck", vector(deck.x, deck.z, turn(deck.yaw), deck.pitch));
    if (deck.driving)
      q.set(
        "helm",
        deck.external ? vector(orbit ? turn(orbit) : 0, lookDown) : "inside",
      );
  } else {
    q.set("x", decimal(pos.x));
    q.set("z", decimal(pos.z));
    q.set("depth", decimal(-pos.y));
    q.set("yaw", decimal(turn(heading), 5));
    q.set("pitch", decimal(pitch, 5));
    if (macro) q.set("macro", decimal(macro, 2));
  }
  q.set("time", decimal(fishTime, 2));
  q.set("light", light ? "1" : "0");
  if (typeof settings.night === "boolean")
    q.set("night", settings.night ? "1" : "0");
  q.set("wildlife", settings.showcase ? "showcase" : "seasonal");
  for (const key of Object.keys(fields)) q.set(key, decimal(settings[key]));
  return url.href;
}
function number(value, min, max) {
  if (typeof value !== "string" || !value.trim() || value.length > 15)
    return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}
function vector(q, key, ...ranges) {
  const list = q.get(key)?.split(",");
  if (!list || list.length !== ranges.length) return null;
  const values = list.map((value, i) => number(value, ...ranges[i]));
  return values.includes(null) ? null : values;
}
export function readPosition(q, site, { reload = false } = {}) {
  // Never restore coordinates against a different or unknown map.
  if (q.get("site") !== site.name) return null;
  const bound = site.radius + 80;
  const span = [-bound, bound],
    angle = [-3.142, 3.142];
  const x = number(q.get("x"), ...span),
    z = number(q.get("z"), ...span);
  const depth = number(q.get("depth"), -0.24, 150);
  const swim = [x, z, depth].every((n) => n !== null);
  const deck = vector(
    q,
    "deck",
    [-6.17, 1.52],
    [-14.55, 11.34],
    angle,
    [-1.18, 1.04],
  );
  if (!swim && !deck) return null;
  // The address bar tracks the active dive, including custom wildlife from
  // earlier versions. A reload keeps the spot but starts with fresh schools.
  const options = {};
  if (["0", "1"].includes(q.get("night")))
    options.night = q.get("night") === "1";
  const mode = q.get("wildlife");
  if (!reload && (mode === "showcase" || mode === "seasonal"))
    options.showcase = mode === "showcase";
  for (const [key, range] of Object.entries(fields)) {
    if (reload && key === "fish") continue;
    const value = number(q.get(key), ...range);
    if (
      value !== null &&
      (key === "current" || Number.isInteger(value)) &&
      (key !== "direction" || value % 5 === 0)
    )
      options[key] = value;
  }
  const seed = number(q.get("seed"), 0, 4294967295);
  return {
    options,
    seed: Number.isInteger(seed) ? seed : null,
    boat: vector(q, "boat", span, span, angle),
    deck: swim ? null : deck,
    helm:
      q.get("helm") === "inside"
        ? "inside"
        : vector(q, "helm", angle, [-0.045, 1.16]),
    third: q.get("view") === "third",
    light: q.get("light") !== "0",
    x,
    z,
    depth,
    heading: number(q.get("yaw"), ...angle) ?? 0,
    pitch: number(q.get("pitch"), -1.54, 1.54) ?? -0.12,
    macro: number(q.get("macro"), 7, 67),
    fishTime: number(q.get("time"), -10, 86400),
  };
}

export async function copyPosition(link) {
  try {
    await navigator.clipboard.writeText(link);
    return true;
  } catch {
    window.prompt("Copy this dive link", link);
    return false;
  }
}
