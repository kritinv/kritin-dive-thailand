import { test } from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Raycaster, Scene, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { extraLineFeet, lineFoot } from "../src/sites/approach.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { specials, extraViews } from "../src/sites/views.js";

// Sample the same gridded surface as the chart and swimming physics. Values
// describe the simulated relief and are independent of camera depths.
const bands = {
  12: [
    [0, 0, 5, 6],
    [58, 25, 29, 30],
  ],
  13: [
    [-9, -37, 1, 2.3],
    [5, 10, 9, 10],
    [-42, -25, 20, 24],
  ],
  14: [
    [-5, -4, 1.5, 3],
    [-4, -28, 20, 22],
    [-60, -55, 25, 28],
  ],
  15: [
    [-21, 11, 5, 8],
    [72, 6, 13, 15],
  ],
  16: [
    [-45, -8, 15, 18],
    [53, 46, 26, 28],
  ],
  17: [
    [-28, 10, 6, 9],
    [5, 5, 10, 14],
    [73, 22, 18, 20],
  ],
  18: [
    [-1, 28, 9.5, 10.5],
    [60, 13, 29, 32],
  ],
  19: [
    [-8, 66, 12, 15],
    [108, 3, 32, 35],
  ],
  30: [
    [15, 25, 1, 3],
    [28, 25, 16, 19],
    [41, -25, 14, 16],
    [59, -25, 24, 26],
  ],
  31: [
    [22, -29, 7, 9],
    [21, 54, 14, 17],
  ],
  32: [
    [14, -6, 3, 5],
    [-12, -7, 4, 6],
    [65, 0, 22, 24],
    [-83, 0, 29, 30],
  ],
  33: [
    [-23, 87, 4, 7],
    [48, 53, 7, 10],
  ],
  34: [
    [-5, -3, -3, 0],
    [9, -3, 0, 2],
    [6, 10, 0, 1],
    [-72, 72, 19, 23],
    [-82, 78, 24, 25],
  ],
  35: [
    [-26, -7, 6, 7],
    [-49, 8, 4, 5],
  ],
  36: [
    [-45, 8, 4, 5],
    [44, -7, 5, 7],
  ],
  37: [
    [-1, 4, -1, 0],
    [37, 50, 23, 24],
  ],
};
for (const site of sites.filter((s) => bands[s.index])) {
  const id = site.index;
  test(
    site.name + " matches Gulf relief bands and leaves cameras clear",
    () => {
      const floor = createFloor(site),
        scene = new Scene();
      const collide = createLandmarks(scene, site, floor, generator(911));
      for (const [x, z, lo, hi] of bands[id]) {
        const depth = -floor(x, z);
        assert.ok(depth >= lo && depth <= hi, `(${x},${z}) at ${depth}`);
      }
      for (const [label, x, d, z] of [
        ["entry", ...site.spawn],
        ...site.points,
        specials[id],
        ...extraViews(site),
      ]) {
        assert.ok(-floor(x, z) > d + 1.1, label);
        const p = new Vector3(x, -d, z),
          before = p.clone();
        collide(p);
        assert.ok(p.equals(before), label);
      }
      if ([34, 35, 37].includes(id)) {
        const lines = [lineFoot(site), ...extraLineFeet(site)];
        assert.equal(lines.length, { 34: 1, 35: 2, 37: 4 }[id]);
        for (const point of lines) assert.ok(floor(...point) < -2.1);
        if (id === 34) assert.ok(Math.abs(-floor(...lines[0]) - 12) < 0.6);
        if (id === 35)
          assert.deepEqual(
            lines.map((p) => floor.rock(...p)),
            [true, false],
          );
      }
      if (id === 30) assert.ok(!floor.rock(59, -25));
      if (id === 33) assert.ok(!floor.rock(48, 53));
      if (id === 34) assert.ok(!floor.rock(-60, 60) && floor.rock(-72, 72));
      if (id === 36) {
        const wall = scene.children.find(
          (o) => o.geometry === scene.userData.landmarkGeometry,
        );
        wall.material.side = DoubleSide;
        const ray = new Raycaster(
          new Vector3(45, -4.78, -5),
          new Vector3(0, 1, 0),
        );
        assert.ok(ray.intersectObject(wall)[0].distance > 1);
        for (let z = -12; z <= 3; z += 0.25) {
          const p = new Vector3(45, -4.78, z),
            before = p.clone();
          collide(p);
          assert.ok(before.equals(p) && p.y - floor(p.x, z) > 1);
        }
      }
      if (id === 34 || id === 36) {
        createCoral(scene, site, floor, generator(911));
        const bed = scene.userData.colonies.filter(
          ({ p, speciesIndex }) =>
            speciesIndex === 5 &&
            (id === 34 ? p.z > 22 && p.y < -8 : p.x < -23 && p.z < 25),
        );
        assert.ok(bed.length > 40, `${bed.length} in anemone bed`);
      }
    },
  );
}
