import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import {
  colonyMesh,
  fanTexture,
  seaFan,
  softCoral,
} from "../src/marine/reef/colony-models.js";

function dimensions(geometry, budget) {
  const { position, normal, color, uv } = geometry.attributes;
  assert.ok(geometry.index.count / 3 <= budget);
  assert.equal(normal.count, position.count);
  assert.equal(color.count, position.count);
  assert.equal(uv.count, position.count);
  const n = new Vector3();
  for (let i = 0; i < normal.count; i++)
    assert.ok(n.fromBufferAttribute(normal, i).lengthSq() > 0.99);
  geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(new Vector3());
  geometry.dispose();
  return size;
}

test("soft coral crowns keep their distinct profiles through all viewing distances", () => {
  const profile = (site) => {
    const grow = (d, r, b) => softCoral(d, r, b, site);
    const sizes = [0, 1, 2].map((d) =>
      dimensions(colonyMesh(grow, d), [160, 1400, 10000][d]),
    );
    for (const size of sizes) {
      assert.ok(Math.abs(size.y - sizes[2].y) < 0.08);
      assert.ok(size.distanceTo(sizes[2]) < 0.17);
    }
    return sizes[2];
  };
  const richelieu = profile(0);
  const daeng = profile(4);
  const muang = profile(5);
  assert.ok(daeng.y > richelieu.y * 1.15);
  assert.ok(daeng.x < muang.x * 0.75);
  assert.ok(richelieu.x > richelieu.y);
  assert.ok(muang.z > richelieu.z);
});

test("Gorgonian fans preserve open water between twigs and their local proportions", () => {
  const profile = (site) => {
    const texture = fanTexture(site);
    const { data, width, height } = texture.image;
    let twigs = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i]) twigs++;
    }
    const coverage = twigs / (width * height);
    assert.ok(coverage > 0.38 && coverage < 0.7);
    texture.dispose();
    const sizes = [0, 1, 2].map((d) =>
      dimensions(seaFan(d, site), [80, 550, 1850][d]),
    );
    for (const size of sizes) assert.ok(size.distanceTo(sizes[2]) < 0.15);
    return sizes[2];
  };
  const richelieu = profile(0);
  const hinWong = profile(18);
  const boulderCity = profile(26);
  assert.ok(richelieu.x > hinWong.x * 1.3);
  assert.ok(hinWong.y > boulderCity.y);
  assert.ok(hinWong.z > richelieu.z);
});
