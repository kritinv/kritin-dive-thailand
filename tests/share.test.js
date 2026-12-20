import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Vector3 } from "three";
import { createDeck } from "../src/boats/deck.js";
import { defaults } from "../src/controls/conditions.js";
import { createNavigation } from "../src/controls/navigation.js";
import { positionURL, readPosition } from "../src/controls/share.js";
import { sites } from "../src/sites/sites.js";

// The ampersand in the patrol boat names must survive URL encoding.
const site = sites.find((s) => s.index === 44);
const settings = {
  month: 4,
  visibility: 11,
  current: 0.23,
  direction: 355,
  buoyancy: -8,
  particles: 88,
  sun: 49,
  fish: 0,
  showcase: false,
};
const base =
  "https://example.org/games/thailand/?scene=chang&token=old#controls";
function link(overrides = {}, address = base) {
  return new URL(
    positionURL(address, {
      site,
      settings,
      seed: 0xffffffff,
      pos: new Vector3(-10.5, -15.4, 1),
      boat: [25, -17, Math.PI * 2 - 0.61],
      heading: 4 * Math.PI + 0.23456,
      pitch: -0.18431,
      macro: 17.5,
      third: false,
      light: true,
      fishTime: 79.16,
      ...overrides,
    }),
  );
}

test("swim links keep the website path, location, encounter seed and conditions", () => {
  const url = link(),
    q = url.searchParams;
  assert.equal(
    url.origin + url.pathname,
    "https://example.org/games/thailand/",
  );
  assert.equal(url.hash, "");
  for (const key of ["scene", "token", "deck", "helm"]) assert.ok(!q.has(key));
  assert.equal(q.get("site"), site.name);
  const saved = readPosition(q, site);
  assert.deepEqual([saved.x, saved.depth, saved.z], [-10.5, 15.4, 1]);
  assert.deepEqual(
    [saved.heading, saved.pitch, saved.macro],
    [0.23456, -0.18431, 17.5],
  );
  assert.deepEqual(
    [saved.third, saved.light, saved.fishTime],
    [false, true, 79.16],
  );
  assert.deepEqual(saved.boat, [25, -17, -0.61]);
  assert.equal(saved.seed, 0xffffffff);
  assert.deepEqual(saved.options, settings);
});

test("a local game shares a public link and preserves the deck or either helm view", () => {
  const deck = createDeck();
  const state = {
    deck,
    seed: 0,
    third: true,
    light: false,
    settings: { ...settings, showcase: true },
  };
  const url = link(state, "file:///games/thai-dives/index.html");
  assert.equal(url.origin, "https://kritin-dive-thailand.vercel.app");
  assert.equal(url.pathname, "/");
  assert.ok(!url.href.includes("Users"));
  const q = url.searchParams;
  for (const key of ["x", "z", "depth", "macro", "helm"])
    assert.ok(!q.has(key));
  const saved = readPosition(q, site);
  assert.deepEqual(saved.deck, [deck.x, deck.z, deck.yaw, deck.pitch]);
  assert.equal(saved.seed, 0);
  assert.deepEqual(saved.options, state.settings);
  assert.ok(saved.third && !saved.light);
  deck.atWheel();
  assert.equal(readPosition(link(state).searchParams, site).helm, "inside");
  deck.external = true;
  const camera = link({ ...state, orbit: Math.PI * 2 - 0.8, lookDown: 0.51 });
  assert.deepEqual(readPosition(camera.searchParams, site).helm, [-0.8, 0.51]);
});

test("surface links preserve every site’s conditions and negative starting times", () => {
  for (const map of sites) {
    // Water colour comes from the site itself when a link is opened.
    const { color, ...preset } = defaults(map);
    const url = link({
      site: map,
      settings: preset,
      pos: new Vector3(0, 0.22, 0),
      heading: Math.PI,
      macro: 0,
      light: false,
      fishTime: -1.6,
    });
    const saved = readPosition(url.searchParams, map);
    assert.deepEqual(saved.options, preset, map.name);
    assert.equal(saved.depth, -0.22);
    assert.equal(saved.macro, null);
    assert.equal(saved.light, false);
    assert.equal(saved.fishTime, -1.6);
    assert.ok(Math.abs(saved.heading - Math.PI) < 0.00001);
  }
});

test("position links inherit full Showcase schools unless explicitly overridden", () => {
  const q = new URLSearchParams({
    site: site.name,
    x: "0",
    z: "1",
    depth: "9",
  });
  const restore = () => ({
    ...defaults(site),
    ...readPosition(q, site).options,
  });
  assert.equal(restore().fish, 100);
  assert.equal(restore().showcase, true);
  q.set("wildlife", "seasonal");
  assert.equal(restore().showcase, false);
  assert.equal(restore().fish, 100);
  q.set("wildlife", "unknown");
  assert.equal(restore().showcase, true);
  for (const fish of [100, 0, 43]) {
    q.set("fish", String(fish));
    assert.equal(restore().fish, fish);
  }
  q.set("fish", "101");
  assert.equal(restore().fish, defaults(site).fish);
});

test("reloading keeps the shared spot and water but restores the wildlife defaults", () => {
  const q = link().searchParams;
  const direct = readPosition(q, site);
  const reloaded = readPosition(q, site, { reload: true });
  assert.deepEqual(direct.options, settings);
  const { fish, showcase, ...other } = settings;
  assert.deepEqual(reloaded.options, other);
  assert.deepEqual(reloaded, { ...direct, options: other });
  const restored = { ...defaults(site), ...reloaded.options };
  assert.equal(restored.fish, 100);
  assert.equal(restored.showcase, true);
});

test("unknown maps and malformed coordinates cannot place the player", () => {
  const parse = (fields) =>
    readPosition(new URLSearchParams({ site: site.name, ...fields }), site);
  const swim = { x: "0", z: "1", depth: "9" };
  for (const invalid of [
    { site: "unknown" },
    { x: " " },
    { z: "NaN" },
    { depth: "Infinity" },
    { x: String(site.radius + 81) },
    { depth: "-12" },
    { z: "1".repeat(5000) },
  ])
    assert.equal(parse({ ...swim, ...invalid }), null);
  for (const deck of [
    "",
    "0,1,2",
    "0,,0,0",
    "0,1,0,0,2",
    "9,0,0,0",
    "0,0,0,<script>",
  ])
    assert.equal(parse({ deck }), null);
  const saved = parse({
    ...swim,
    seed: "4294967296",
    boat: "1,2,NaN",
    yaw: "10",
    pitch: "-4",
    month: "2.5",
    current: "-4",
    direction: "71",
    sun: "999",
    fish: "1e99",
    macro: "1000",
    time: "-900",
    helm: "1,2",
  });
  assert.deepEqual(saved.options, {});
  assert.equal(
    parse({ ...swim, direction: "360" }).options.direction,
    undefined,
  );
  for (const key of ["seed", "boat", "macro", "fishTime", "helm"])
    assert.equal(saved[key], null, key);
  assert.deepEqual([saved.heading, saved.pitch], [0, -0.12]);
});

test("restoring a moorage checks both ends of the boat and preserves the original buoy", () => {
  const map = {
    ...site,
    boat: [0, 0],
    dock: [0, -60],
    coastBlocked: (x) => x > 35,
  };
  const nav = createNavigation(
    map,
    () => -30,
    () => {},
    new Scene(),
  );
  assert.ok(nav.restoreMoorage(...map.dock, 0));
  assert.ok(nav.docked && nav.anchored);
  for (const pose of [
    [32, 0, Math.PI / 2],
    [32, 0, -Math.PI / 2],
    [0, nav.bound + 1, 0],
    [0, 0, NaN],
  ]) {
    assert.equal(nav.restoreMoorage(...pose), false);
    assert.deepEqual(map.boat, map.dock);
  }
  nav.update(0.04, 1, 0);
  assert.ok(nav.castingOff);
  const saved = readPosition(link().searchParams, site);
  assert.ok(nav.restoreMoorage(...saved.boat));
  assert.ok(!nav.docked && nav.anchored);
  assert.deepEqual([...map.boat, nav.yaw], saved.boat);
  assert.deepEqual(nav.buoy, [0, 0]);
  nav.update(0.04, 1, 0);
  assert.ok(!nav.castingOff && nav.speed > 0);
});

test("day and night persist separately from the torch, including on reload", () => {
  for (const night of [true, false]) {
    const q = link({
      settings: { ...settings, night },
      light: !night,
    }).searchParams;
    for (const reload of [false, true]) {
      const saved = readPosition(q, site, { reload });
      assert.equal(saved.options.night, night);
      assert.equal(saved.light, !night);
    }
    q.set("night", "maybe");
    assert.equal(readPosition(q, site).options.night, undefined);
  }
});
