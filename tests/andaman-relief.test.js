import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { extraViews, specials } from "../src/sites/views.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { colonyMesh } from "../src/marine/reef/colony-models.js";
import { fireCoral } from "../src/marine/reef/forms/fire-coral.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { andamanIds } from "../src/sites/andaman-relief.js";

// Test lanes in game metres, each from x, depth, z to x, depth, z.
const routes = {
  2: [[-21.1, 17, 31, -21.6, 17, 41.5]],
  4: [[-34, 21, 8, -30, 21, 8]],
  20: [[-46, 21, 52, -46, 21, 62]],
  23: [
    [43, 19, -2, 34, 19, -2],
    [43, 22.5, -2, 34, 22.5, -2],
    [36, 13.5, 39, 26, 13.5, 39],
  ],
  24: [
    [-20, 23.6, 2, -24.1, 23.6, -10],
    [0, 18, 44, 0, 18, 34],
    [0, 20, 34, 0, 22, 23],
  ],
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
    if (index === 20) {
      for (let d = 5; d <= 21; d += 0.25) clear(pos([-46, d, 52]));
    }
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
      if ([4, 20, 23, 24].includes(index))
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

// Independent cross-sections through the rendered height field in game
// metres. Camera stops are deliberately above these depth bands.
const profiles = {
  20: [
    [0, 60, 19, 21, false],
    [0, -80, 32, 35, false],
    [34, 21, 2.5, 4.5],
  ],
  21: [
    [47, 39, 23, 25, false],
    [65, 39, 14, 15.5, true],
    [83, 39, 21, 23],
  ],
  22: [
    [-1, -22, 4.5, 6.5],
    [11, 30, 23.5, 25, false],
    [20, 35, 15, 17.5, true],
  ],
  23: [
    [34, -2, 23.3, 25.5],
    [26, 39, 15, 17.5],
  ],
  24: [
    [0, 36, 21, 23],
    [0, 24, 24, 27],
  ],
  25: [
    [20, -2, 11, 13, true],
    [30, 0, 23.5, 25, false],
    [50, 0, 34, 36, false],
  ],
  26: [
    [-4, 0, 11.5, 13.5],
    [-8, -28, 35, 37, false],
    [7, 32, 37, 40, false],
  ],
  27: [
    [0, -50, 8.5, 10.5],
    [-7, -5, 11.5, 13.5],
    [3, 16, 17, 19.6],
  ],
  28: [
    [-7, -8, 5, 8],
    [40, 1, 13, 15, false],
    [60, 1, 25, 27, false],
    [55, 35, 21, 23],
  ],
  29: [
    [-21, -88, 3.5, 6],
    [-4, 83, 5, 9],
    [45, 92, 21, 23, false],
  ],
};
for (const site of sites.filter((s) => profiles[s.index])) {
  test("chart depths and extra camera stops at " + site.name, () => {
    const floor = createFloor(site);
    for (const [x, z, min, max, stone] of profiles[site.index]) {
      const depth = -floor(x, z);
      assert.ok(min <= depth && depth <= max, [x, z, depth]);
      if (stone !== undefined) assert.equal(floor.rock(x, z), stone, [x, z]);
    }
    for (const [name, x, d, z] of [
      ...site.points,
      specials[site.index],
      ...extraViews(site),
    ])
      assert.ok(-floor(x, z) > d + 0.6, name);
  });
}

test("Lak Siam has dedicated fire coral with a consistent crown and an encrusting base", () => {
  const site = sites.find((s) => s.index === 29);
  const scene = new T.Scene();
  createCoral(scene, site, createFloor(site), generator(648));
  const blades = scene.children.filter(
    (m) => m.userData.reefLabel === "Fire coral",
  );
  assert.equal(blades.length, 3);
  for (const [level, mesh] of blades.entries()) {
    const geometry = colonyMesh(fireCoral, level);
    geometry.computeBoundingBox();
    assert.equal(mesh.geometry.index.count, geometry.index.count);
    assert.ok(mesh.instanceMatrix.count > 20);
    assert.ok(geometry.index.count / 3 <= [160, 1400, 25000][level]);
    const { min, max } = geometry.boundingBox;
    assert.ok(min.y < 0 && max.y > 0.34 && max.y < 0.39);
  }
});
