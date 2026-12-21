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

test("stone footprints use the supporting triangle normal and clear on a new dive", () => {
  const { map, bake } = reefShade();
  const p = new Vector3(1 / 16, -10, 1 / 16);
  const stamp = bake(60, assert.fail, []);
  const read = (dx, dz) => map.image.data[(512 + dz) * 1024 + 512 + dx];
  stamp(p, 1, new Matrix4().makeRotationZ(Math.PI / 2), true);
  assert.equal(read(0, 0), 0);
  stamp(p, 1, new Matrix4().makeRotationZ(1.09), true);
  assert.ok(read(0, 0) > read(0, 3) && read(0, 3) > read(3, 0));
  bake(60, assert.fail, []);
  assert.equal(read(0, 0), 0);
  map.dispose();
});
