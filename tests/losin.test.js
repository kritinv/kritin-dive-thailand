import assert from "node:assert/strict";
import { test } from "node:test";
import { Scene } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { sites } from "../src/sites/sites.js";
import { specials } from "../src/sites/views.js";

for (const [index, cx, cz] of [
  [38, 48, 54],
  [39, 0, -61],
]) {
  const site = sites.find((s) => s.index === index);
  const floor = createFloor(site);
  const depth = (x, z) => -floor(cx + x, cz + z);

  test(
    site.name + " has a small exposed rock and a steep windward face",
    () => {
      let dry = 0;
      for (let z = -12; z <= 12; z += 0.5) {
        for (let x = -12; x <= 12; x += 0.5) {
          if (depth(x, z) < 0) dry += 0.25;
        }
      }
      assert.ok(dry > 85 && dry < 125, "dry footprint in square metres");
      const [x, z] = site.reefs.find((r) => r[4] < 0);
      assert.ok(floor(x, z) > 2 && floor(x, z) < 3.5, "beacon footing");
      for (const [dx, dz] of [
        [0, -1],
        [1, 0],
      ]) {
        assert.ok(depth(12 * dx, 12 * dz) < 12);
        assert.ok(depth(30 * dx, 30 * dz) > 28);
        assert.equal(floor.rock(cx + 40 * dx, cz + 40 * dz), false);
      }
      // Follow the shelf inside the corresponding playable window.
      const [dx, dz] = index === 38 ? [-1, 0] : [0, 1];
      for (const r of [85, 120, 155, 180]) {
        const d = depth(dx * r, dz * r);
        assert.ok(d > 11 && d < 28, "sheltered slope at " + r);
      }
      for (const [label, u, d, v] of [
        ["Entry", ...site.spawn],
        specials[index],
        ...site.points,
      ]) {
        assert.ok(Math.hypot(u, v) < site.radius - 3, label);
        assert.ok(-floor(u, v) - d > 1.1, label);
      }
    },
  );

  test(
    site.name + " separates shallow rock, coral stands and deeper fans",
    () => {
      const scene = new Scene();
      createCoral(scene, site, floor, generator(911));
      const reef = scene.userData.colonies;
      const faces = reef.filter((c) => c.p.y < -15 && c.p.y > -23);
      const acropora = faces.filter((c) => [2, 4].includes(c.speciesIndex));
      assert.ok(acropora.length > 0.6 * faces.length);
      assert.ok(reef.every((c) => c.p.y < -5.7 && c.p.y > -33.1));
      assert.ok(reef.some((c) => c.speciesIndex === 8 && c.p.y > -12));
      assert.ok(reef.some((c) => c.speciesIndex === 1 && c.p.y < -26));
      const [, x, , z] = site.points[index === 38 ? 1 : 0];
      const stand = reef.filter((c) => Math.hypot(c.p.x - x, c.p.z - z) < 6);
      const form = index === 38 ? 4 : 2;
      assert.ok(stand.filter((c) => c.speciesIndex === form).length >= 10);
    },
  );
}
