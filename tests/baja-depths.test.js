import assert from "node:assert/strict";
import { test } from "node:test";
import { bajaSites } from "../src/sites/baja.js";
import { approach, chartOffset, lineFoot } from "../src/sites/approach.js";
import { createFloor } from "../src/environment/terrain.js";

test("Los Islotes has sandy anchor and south aprons, a deep arch bed and steep end walls", () => {
  const site = bajaSites.find((s) => s.index === 45);
  const floor = createFloor(site);
  for (const [x, z, depth] of [
    [...approach(site), 18],
    [-36, 22, 12],
    [-84, 0, 30],
    [70, 0, 30],
  ]) {
    assert.ok(Math.abs(depth + floor(x, z)) < 0.7, `sand at ${x},${z}`);
    assert.ok(!floor.rock(x, z));
  }
  assert.ok(floor(-77, 0) > -16 && floor(58, 0) > -16);
  for (let z = -11; z <= 11; z += 0.5) {
    assert.ok(Math.abs(14 + floor(28, z)) < 1.8, `arch bed at ${z}`);
  }
});

test("El Bajo crests stay below the line and chart stops, with a broad upper shelf and steep drop", () => {
  const site = bajaSites.find((s) => s.index === 46);
  const floor = createFloor(site);
  assert.deepEqual(lineFoot(site), [0, 0]);
  for (const [z, depth] of [
    [-112, 25.5],
    [0, 18],
    [110, 21],
  ]) {
    assert.ok(Math.abs(floor(0, z) + depth) < 1);
  }
  for (const [name, x, d, z] of site.points)
    assert.ok(-d - floor(x, z) > 1.2, name);
  for (const sign of [-1, 1]) {
    assert.ok(-floor(sign * 40, 0) < 35);
    assert.ok(-floor(sign * 58, 0) > 50);
  }
});

test("El Bajo's NW and SE chart targets follow the compass rotation", async (t) => {
  const labels = [];
  function canvas() {
    const el = { width: 780 };
    const ctx = new Proxy(
      {
        canvas: el,
        fillText: (label, x) => {
          if (x === 0) labels.push(label);
        },
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        createRadialGradient: () => ({ addColorStop() {} }),
      },
      { get: (o, k) => o[k] ?? (() => {}) },
    );
    el.getContext = () => ctx;
    return el;
  }
  globalThis.document = { createElement: canvas, querySelector: canvas };
  t.after(() => delete globalThis.document);
  const { makeChart, drawCompass } = await import("../src/ui/instruments.js");
  const site = { ...bajaSites.find((s) => s.index === 46), boat: [0, 0] };
  assert.equal(chartOffset(site), 315);
  drawCompass(0, site);
  assert.ok(labels.includes("NW"));
  const chart = makeChart(site, () => -18);
  const markers = chart({ x: 0, z: 0 }, 0, new Set(), canvas());
  for (const [i, z] of [
    [2, -112],
    [4, 110],
  ]) {
    const { anchorX, anchorZ } = markers.find((m) => m.i === i);
    const expected = (z * Math.SQRT1_2 * 136) / site.radius;
    assert.ok(Math.abs(anchorX - expected) < 1e-6);
    assert.ok(Math.abs(anchorZ - expected) < 1e-6);
  }
});
