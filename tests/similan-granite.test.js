import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, SphereGeometry, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { weatherGranite } from "../src/sites/similan-granite.js";

test("granite cuts stay inside the original envelope and follow local weathering", () => {
  const source = new SphereGeometry(5, 96, 48).attributes.position;
  const point = new Vector3(),
    axis = new Vector3();
  const means = [26, 2, 24].map((site) => {
    const skin = source.clone();
    const light = weatherGranite(skin, site, 2.2);
    let cut = 0,
      deepest = 0;
    for (let i = 0; i < skin.count; i++) {
      point.fromBufferAttribute(skin, i);
      axis.fromBufferAttribute(source, i).normalize();
      const r = point.length();
      assert.ok(r > 3.29 && r <= 5.00001);
      assert.ok(point.dot(axis) > r - 1e-5);
      assert.ok(light[i] > 0 && light[i] < 1.3);
      cut += 5 - r;
      deepest = Math.max(deepest, 5 - r);
    }
    assert.ok(deepest > 0.27);
    // No open longitude seam or sudden change in the baked shadow.
    for (let j = 0; j < skin.count; j += 97) {
      assert.ok(
        point
          .fromBufferAttribute(skin, j)
          .distanceTo(axis.fromBufferAttribute(skin, j + 96)) < 1e-5,
      );
      assert.ok(Math.abs(light[j] - light[j + 96]) < 1e-5);
    }
    return cut / skin.count;
  });
  assert.ok(means[0] < means[1] && means[1] < means[2]);
});

for (const index of [2, 24, 26]) {
  const site = sites.find((s) => s.index === index);
  test(
    site.name +
      " colonies are anchored once and face out of their collision surface",
    () => {
      const scene = new Scene();
      createLandmarks(scene, site, createFloor(site), generator(911));
      const { rockColonies, landmarkGeometry } = scene.userData;
      const { position, normal } = landmarkGeometry.attributes;
      const waiting = new Map(
        rockColonies.map((c) => [c.p.toArray().join(), c]),
      );
      assert.ok(waiting.size > 25);
      assert.equal(waiting.size, rockColonies.length);
      const vertex = new Vector3(),
        axis = new Vector3();
      for (let i = 0; i < position.count && waiting.size; i++) {
        const key = vertex.fromBufferAttribute(position, i).toArray().join();
        const colony = waiting.get(key);
        if (!colony) continue;
        axis.setFromMatrixColumn(colony.transform, 1).normalize();
        assert.ok(axis.dot(vertex.fromBufferAttribute(normal, i)) > 0.8);
        waiting.delete(key);
      }
      assert.equal(waiting.size, 0);
    },
  );
}
