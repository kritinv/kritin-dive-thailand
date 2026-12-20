import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Vector3 } from "three";
import { mooring } from "../src/environment/ocean.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import {
  approach,
  lineFoot,
  secondaryBuoy,
  secondaryLineFoot,
} from "../src/sites/approach.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { wreckViews } from "../src/sites/views.js";

for (const id of [11, 40, 44]) {
  const site = sites.find((s) => s.index === id);
  test(
    site.name +
      " starts beside an off-wreck line and both buoys match the chart",
    () => {
      const scene = new Scene();
      const floor = createFloor(site);
      const collide = createLandmarks(scene, site, floor, generator(911));
      const [bx, bz] = mooring(site, floor, collide);
      const [sx, sz] = approach(site);
      assert.ok(Math.hypot(sx - bx, sz - bz - 11.35) < 5);
      for (const [foot, top] of [
        [lineFoot(site), approach(site)],
        [secondaryLineFoot(site), secondaryBuoy(site)],
      ]) {
        const [x, z] = foot;
        assert.ok(Math.abs(x) >= 6);
        const bottom = floor(x, z);
        const p = new Vector3(x, bottom + 0.9, z);
        collide(p);
        assert.ok(p.y > bottom + 1, "independent solid block");
        const marker = scene.getObjectByName(
          id === 40 && top[0] === sx
            ? "Hardeep bow buoy and descent line"
            : "Off-wreck descent lines",
        );
        const points = marker.geometry.attributes.position;
        let surface = false,
          bed = false;
        for (let i = 0; i < points.count; i++) {
          p.fromBufferAttribute(points, i);
          if (p.y > 0 && Math.hypot(p.x - top[0], p.z - top[1]) < 0.4)
            surface = true;
          if (p.y < bottom + 1.1 && Math.hypot(p.x - x, p.z - z) < 0.16)
            bed = true;
        }
        assert.ok(
          surface && bed,
          "line reaches the seabed and its charted surface position",
        );
      }
      if (id === 11) {
        assert.deepEqual(lineFoot(site), [-42, 35]);
        assert.deepEqual(secondaryLineFoot(site), [-35, -1]);
      } else if (id === 44) {
        assert.deepEqual(lineFoot(site), [-11, 1]);
        assert.deepEqual(secondaryLineFoot(site), [11, 1]);
      } else {
        const [, x, , z, yaw] = wreckViews[0];
        assert.ok(
          Math.abs(Math.atan2(sx - x, z - sz) - yaw) < 0.1,
          "camera faces black buoy",
        );
      }
    },
  );
}
