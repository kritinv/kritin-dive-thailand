import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix4, Vector3 } from "three";
import { reefShade } from "../src/environment/reef-shade.js";

test("Seabed occlusion follows the slope, ignores suspended roots and clears between sites", () => {
  const { map, span, bake } = reefShade();
  const { data, width } = map.image;
  const flat = () => -15;
  const root = {
    // Center on a texel at eight pixels per metre.
    p: new Vector3(1 / 16, -15, 1 / 16),
    scale: 1,
    transform: new Matrix4(),
  };
  const sample = (dx, dz) => data[(width / 2 + dz) * width + width / 2 + dx];
  bake(60, flat, [root]);
  assert.equal(span.value, 128);
  const center = sample(0, 0),
    side = sample(3, 0);
  assert.ok(center > side && side > 0);
  assert.equal(sample(0, 3), side);
  assert.equal(sample(8, 0), 0);
  bake(60, (x) => -15 + (x - root.p.x) * 2, [root]);
  assert.ok(sample(3, 0) < side);
  assert.equal(sample(0, 3), side);
  bake(60, flat, Array(50).fill(root));
  assert.equal(sample(0, 0), 255);
  bake(
    80,
    flat,
    [-8, -23].map((y) => ({ ...root, p: new Vector3(0, y, 0) })),
  );
  assert.equal(span.value, 168);
  assert.equal(data.some(Boolean), false);
  assert.equal(map.image.data, data);
  assert.equal(map.version, 4);
  map.dispose();
});
