import assert from "node:assert/strict";
import { test } from "node:test";
import { sites } from "../src/sites/sites.js";
import { specials } from "../src/sites/views.js";

// Record the paint operations relevant to invalidation and hit testing.
function canvas(width) {
  const el = { width, height: width, paints: 0, labels: [], images: [] };
  const context = new Proxy(
    {
      canvas: el,
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      createRadialGradient: () => ({ addColorStop() {} }),
      clearRect: () => el.paints++,
      drawImage: (...args) => el.images.push(args),
      fillText: (...args) => el.labels.push(args),
    },
    { get: (obj, key) => obj[key] ?? (() => {}) },
  );
  el.getContext = () => context;
  return el;
}

test("HUD reuses the dial, tracks moving and discovered symbols and keeps chart hits sharp", async (t) => {
  const radar = canvas(344),
    compass = canvas(620),
    hud = { hidden: false };
  let loaded;
  globalThis.document = {
    fonts: { ready: new Promise((resolve) => (loaded = resolve)) },
    querySelector: (selector) =>
      ({ "#radar": radar, "#compass": compass, "#hud": hud })[selector],
    createElement: () => canvas(300),
  };
  t.after(() => delete globalThis.document);
  const { makeChart, drawCompass } = await import("../src/ui/instruments.js");
  const site = { ...sites.find((s) => s.index === 40), boat: [2, -8] };
  const chart = makeChart(site, () => -20, specials[40]);
  const eye = { x: 8, z: 0 },
    found = new Set([0]);
  const refresh = () => {
    chart(eye, 0, found);
    drawCompass(0);
  };
  refresh();
  refresh();
  const [base, x, y] = radar.images[0];
  assert.deepEqual([base.width, base.height, x, y], [344, 344, 0, 0]);
  assert.equal(radar.paints, 1);
  assert.equal(compass.paints, 1);
  eye.x += 0.001;
  refresh();
  site.boat[0] += 0.1;
  refresh();
  site.boatHeading = 0.75;
  refresh();
  found.delete(0);
  found.add(1);
  refresh();
  assert.equal(radar.paints, 5);
  assert.equal(base.paints, 1);
  loaded();
  await document.fonts.ready;
  refresh();
  assert.equal(base.paints, 2);
  assert.equal(compass.paints, 2);

  hud.hidden = true;
  chart(eye, 1, found);
  drawCompass(90);
  assert.equal(radar.paints, 6);
  assert.equal(compass.paints, 2);
  const target = canvas(780);
  const markers = chart(eye, 1, found, target);
  assert.equal(site.chartExtent, 151);
  assert.equal(target.images[0][0].width, 640);
  assert.equal(markers.length, 10);
  assert.ok(
    markers.find((m) => m.i === 0).anchorZ > 0,
    "Hardeep bow lies south",
  );
  assert.ok(
    markers.find((m) => m.i === 4).anchorZ < 0,
    "Hardeep stern lies north",
  );
  assert.deepEqual(
    target.labels.slice(4),
    markers.map((m) => [m.i + 1, m.x, m.z + 0.25]),
  );
  hud.hidden = false;
  drawCompass(0, site);
  assert.deepEqual(
    compass.labels.findLast(([, x]) => x === 0),
    ["S", 0, 30],
  );
  drawCompass(0, { index: 10 });
  assert.deepEqual(
    compass.labels.findLast(([, x]) => x === 0),
    ["N", 0, 30],
  );
  refresh();
  assert.equal(site.chartExtent, site.radius);
  assert.equal(radar.paints, 6);
  eye.z = 160;
  refresh();
  assert.equal(base.paints, 3);
  assert.equal(site.chartExtent, Math.hypot(eye.x, eye.z) * 1.08);
});
