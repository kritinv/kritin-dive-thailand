import assert from "node:assert/strict";
import test from "node:test";
import { Matrix4, Raycaster, Scene, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createExtras } from "../src/marine/extras.js";
import { findOtherLife } from "../src/ui/finder.js";

for (const index of [8, 35]) {
  const site = sites.find((s) => s.index === index);
  test(site.name + " morays stay visible beyond loose seafloor stones", () => {
    const scene = new Scene();
    const floor = createFloor(site);
    floor.render(scene, () => {});
    const stones = scene.children.filter((m) => m.isInstancedMesh);
    const collide = createLandmarks(scene, site, floor, generator(911));
    createCoral(scene, site, floor, generator(648));
    const update = createExtras(scene, site, floor);
    const eel = scene.children.find((m) => m.userData.den);
    const [x, depth, z] = site.spawn;
    const position = new Vector3(x, -depth, z);
    const pose = new Matrix4();
    const ray = new Raycaster();
    // Simulate a jump from far away, where no den stones are rendered.
    floor.cull(new Vector3(500, 0, 500), 16, false);
    update(5, { position });
    assert.equal(eel.count, 6);
    const seen = new Set();
    for (let n = 0; n < eel.count; n++) {
      const view = findOtherLife(
        eel.name,
        scene,
        site,
        floor,
        collide,
        position,
      );
      assert.ok(view);
      position.set(view[1], -view[2], view[3]);
      const id = scene.userData.lastDen.index;
      seen.add(id);
      eel.getMatrixAt(id, pose);
      floor.cull(position, 16, false);
      // Verify the rendered triangles independently of the placement
      // proxy. The neck used to disappear behind scree at both sites.
      for (const x of [0.14, 0.246, 0.43]) {
        const target = new Vector3(x, 0.026, 0).applyMatrix4(pose);
        ray.far = position.distanceTo(target);
        ray.set(position, target.sub(position).normalize());
        assert.equal(
          ray.intersectObjects(stones, false).length,
          0,
          `den ${id + 1}, body station ${x}`,
        );
      }
    }
    assert.equal(seen.size, 6);
  });
}
