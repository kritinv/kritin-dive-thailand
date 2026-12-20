import assert from "node:assert/strict";
import { test } from "node:test";
import { Raycaster, Scene, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";

for (const id of [11, 40]) {
  const site = sites.find((s) => s.index === id);
  test(`${site.name} has rooted growth on both flanks without blocking ports`, () => {
    const scene = new Scene();
    createLandmarks(scene, site, createFloor(site), generator(911));
    const { hullColonies, landmarkGeometry } = scene.userData;
    const steel = scene.children.find((m) => m.geometry === landmarkGeometry);
    const rolled = id === 40;
    const normal = new Vector3();
    const ray = new Raycaster();
    ray.far = 0.02;
    for (const c of hullColonies) {
      const { x, y, z } = c.p;
      assert.ok(c.hull && c.scale > 0);
      assert.ok(new Vector3().setFromMatrixPosition(c.transform).equals(c.p));
      if (rolled) {
        // The freighter's row of ports faces towards the surface.
        assert.ok(!(x > 1 && x < 2.2 && y > -19.7 && Math.abs(z) < 29));
      } else if (Math.abs(x) > 3 && z > -18 && z < 22) {
        // Correct for Sattakut's stern trim before checking the portholes.
        const level = y + (z + 9) / 32;
        if (Math.abs(level + 25.34) < 0.5) {
          const port = 2 * Math.round((z - 1) / 2) + 1;
          assert.ok(Math.abs(z - port) > 0.5 && c.scale <= 0.23);
        }
      }
    }
    for (const side of [-1, 1]) {
      const flank = hullColonies.filter(({ p, transform }) => {
        normal.setFromMatrixColumn(transform, 1).normalize();
        return p.x * side > (rolled ? 2.46 : 2.95) && normal.x * side > 0.57;
      });
      assert.ok(flank.length > (rolled ? 1000 : 500));
      const forms = new Set(flank.map((c) => c.speciesIndex));
      // Hardeep has soft coral, sponges and whips. Sattakut has low
      // sponges and massive forms close to the portholes.
      for (const form of rolled ? [0, 3, 7] : [3, 8])
        assert.ok(forms.has(form));
      // Check a root on the forward, middle and aft plating independently.
      for (const section of [-1, 0, 1]) {
        const root = flank.find((c) => Math.round(c.p.z / 15) === section);
        assert.ok(root);
        normal.setFromMatrixColumn(root.transform, 1).normalize();
        ray.ray.origin.copy(root.p).addScaledVector(normal, 0.01);
        ray.ray.direction.copy(normal).negate();
        assert.ok(
          ray
            .intersectObject(steel, false)
            .some((h) => h.point.distanceTo(root.p) < 0.00005),
        );
      }
    }
  });
}
