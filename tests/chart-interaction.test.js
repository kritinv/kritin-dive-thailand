import assert from "node:assert/strict";
import { test } from "node:test";
import {
  nearestMarker,
  unproject,
  chartDepth,
} from "../src/ui/chart-interaction.js";
import { contours } from "../src/ui/bathymetry.js";
import { chartOffset } from "../src/sites/approach.js";

test("a local chart hover and click use the nearest actual badge, including entry", () => {
  const a = { i: -1, x: 0, z: -3 },
    b = { i: 0, x: 22, z: -3 };
  const markers = [a, b];
  assert.equal(nearestMarker(markers, 10, -3), a);
  assert.equal(nearestMarker(markers, 12, -3), b);
  assert.equal(nearestMarker(markers, 22, -19), null);
  assert.equal(nearestMarker([], 0, 0), null);
});

test("chart selection inverts every heading and zoom including Hardeep and El Bajo", () => {
  for (const index of [6, 11, 40, 46])
    for (const chartExtent of [71, 151, 282]) {
      const site = { index, chartExtent };
      const theta = (chartOffset(site) * Math.PI) / 180,
        k = 136 / chartExtent;
      const px = k * (17 * Math.cos(theta) + 42 * Math.sin(theta)),
        pz = k * (17 * Math.sin(theta) - 42 * Math.cos(theta));
      const { x, z } = unproject(site, px, pz);
      assert.ok(Math.hypot(x - 17, z + 42) < 1e-8);
    }
});
test("open water keeps depth where possible, finds clearance or refuses a jump", () => {
  assert.equal(
    chartDepth(20, 11, () => true),
    11,
  );
  assert.equal(
    chartDepth(20, 0, () => true),
    9,
  );
  assert.ok(chartDepth(8, 23, (d) => d < 4) < 4);
  assert.equal(
    chartDepth(20, 11, () => false),
    null,
  );
  assert.equal(
    chartDepth(-1, 13, () => true),
    null,
  );
});
test("every contour interpolates the simulated slope, including both branches at a saddle", () => {
  const path = [];
  contours([1, 5, 1, 5], 2, 2, (...v) => path.push(v));
  assert.deepEqual(path, [
    [2, 0.25, 0, 0.25, 1],
    [4, 0.75, 0, 0.75, 1],
  ]);
  path.length = 0;
  contours([1, 3, 3, 1], 2, 2, (...v) => path.push(v));
  assert.equal(path.length, 2);
  assert.ok(path.flat().every(Number.isFinite));
});
test("the hit region for a school leaves room for free teleport beside the fish", () => {
  const fish = { contact: { name: "Giant trevally" }, x: 12, z: -4 };
  assert.equal(nearestMarker([fish], 13, -3), fish);
  assert.equal(nearestMarker([fish], 21, -4), null);
  assert.ok(nearestMarker([{ ...fish, contact: null }], 21, -4));
});
