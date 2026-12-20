import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import { colonyMesh, softCoral } from "../src/marine/reef/colony-models.js";
import { sites } from "../src/sites/sites.js";

test("Richelieu soft coral divides its terminal sprays into separate, attached bud clusters", () => {
  const shoots = new Map();
  const crowns = [];
  function branch(root, tip) {
    const key = root.toArray().join(",");
    if (!shoots.has(key)) shoots.set(key, []);
    shoots.get(key).push(tip.clone());
  }
  function ring(n, previous, vertex, cap) {
    if (n === 16 && !cap) {
      const rim = Array.from({ length: n }, (_, i) =>
        vertex((2 * Math.PI * i) / n),
      );
      const rays = rim.filter(
        (v, i) => v[3] > rim[(i + 1) % n][3] && v[3] > rim[(i + n - 1) % n][3],
      );
      assert.equal(rays.length, 8);
    }
    if (n === 16 && cap) crowns.push(new Vector3().fromArray(vertex(0)));
  }
  softCoral(2, ring, branch, 0);
  const twigs = [...shoots.values()].filter((tips) => tips.length === 1);
  assert.ok(twigs.length > 100);
  assert.equal(crowns.length, twigs.length);
  for (const [tip] of twigs) {
    const buds = shoots.get(tip.toArray().join(","));
    assert.ok(buds?.length >= 2 && buds.length <= 4);
    assert.ok(crowns.some((centre) => buds.some((bud) => bud.equals(centre))));
  }
});

test("soft coral keeps its outline and triangle budgets through all three distances", () => {
  for (const { index } of sites) {
    const sizes = [0, 1, 2].map((detail) => {
      const geometry = colonyMesh(softCoral, detail, index);
      assert.ok(
        geometry.index.count / 3 <= [155, 1354, 10000][detail],
        String(index),
      );
      geometry.computeBoundingBox();
      const size = geometry.boundingBox.getSize(new Vector3());
      geometry.dispose();
      return size;
    });
    for (const size of sizes) {
      assert.ok(size.distanceTo(sizes[2]) < 0.17, String(index));
      assert.ok(Math.abs(size.y - sizes[2].y) < 0.08, String(index));
    }
  }
});
