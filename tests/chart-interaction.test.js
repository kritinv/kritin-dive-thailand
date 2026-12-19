import assert from "node:assert/strict";
import { test } from "node:test";
import { nearestMarker } from "../src/ui/chart-interaction.js";
test("a local chart hover and click use the nearest actual badge, including entry", () => {
  const a = { i: -1, x: 0, z: -3 },
    b = { i: 0, x: 22, z: -3 };
  const markers = [a, b];
  assert.equal(nearestMarker(markers, 10, -3), a);
  assert.equal(nearestMarker(markers, 12, -3), b);
  assert.equal(nearestMarker(markers, 22, -19), null);
  assert.equal(nearestMarker([], 0, 0), null);
});
