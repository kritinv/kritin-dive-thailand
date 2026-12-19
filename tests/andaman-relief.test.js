import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { extraViews, specials } from "../src/sites/views.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { andamanIds } from "../src/sites/andaman-relief.js";

// Test lanes in game metres, each from x, depth, z to x, depth, z.
const routes = {
  2: [[-21.1, 17, 31, -21.6, 17, 41.5]],
  4: [[-34, 21, 8, -30, 21, 8]],
  23: [
    [43, 19, -2, 34, 19, -2],
    [36, 13.5, 39, 26, 13.5, 39],
  ],
  24: [[-20, 23.6, 2, -24.1, 23.6, -10]],
  26: [[-8.7, 20, -46.5, -8.7, 29, -31]],
};
const pos = ([x, d, z]) => new T.Vector3(x, -d, z);
for (const index of andamanIds) {
  const site = sites.find((s) => s.index === index);
  test("Andaman relief preserves swim lanes at " + site.name, () => {
    const floor = createFloor(site),
      scene = new T.Scene(),
      collide = createLandmarks(scene, site, floor, generator(911));
    const [solid] = scene.children;

    function clear(p) {
      const q = p.clone();
      collide(q);
      assert.ok(p.equals(q), "collision at " + p.toArray());
      assert.ok(p.y > floor(p.x, p.z) + 0.62, "seabed at " + p.toArray());
    }
    clear(pos(site.spawn));
    for (const [, x, d, z] of [
      ...site.points,
      specials[index],
      ...extraViews(site),
    ])
      clear(pos([x, d, z]));
    if (index === 8) {
      const beam = new T.Raycaster(
        new T.Vector3(0, 16, -39),
        new T.Vector3(0, -1, 0),
      );
      assert.ok(beam.intersectObject(solid)[0]?.point.y > 9);
      return;
    }
    for (const lane of routes[index]) {
      const start = pos(lane),
        end = pos(lane.slice(3));
      for (let i = 0; i <= 64; i++) clear(start.clone().lerp(end, i / 64));
      // Actual solid triangles on both sides of each passage and overhead
      // at the arch and both cavern mouths. The collision radius must reach them.
      const mid = start.clone().lerp(end, 0.5);
      const lateral =
        index === 4 || index === 23
          ? new T.Vector3(0, 0, 1)
          : new T.Vector3(1, 0, 0);
      const directions = [lateral, lateral.clone().negate()];
      if (index === 4 || index === 23 || index === 24)
        directions.push(new T.Vector3(0, 1, 0));
      for (const dir of directions) {
        const [hit] = new T.Raycaster(mid, dir, 0, 8).intersectObject(solid);
        assert.ok(
          hit && hit.distance > 0.8,
          "Expected rock beyond the swim lane",
        );
        const near = hit.point.clone().addScaledVector(dir, -0.1),
          q = near.clone();
        collide(q);
        assert.ok(near.distanceTo(q) > 0.2, "Rock should block the diver");
      }
    }
  });
}
