import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Scene, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";

test("Sail Rock's carved lip supports the anemones and both west openings connect to the shaft", () => {
  const site = sites.find((s) => s.index === 7);
  const scene = new Scene();
  const floor = createFloor(site);
  const collide = createLandmarks(scene, site, floor, generator(911));
  const wall = scene.children.find(
    (m) => m.geometry === scene.userData.landmarkGeometry,
  );
  const down = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  const lip = scene.userData.rockColonies.filter((c) => c.speciesIndex === 5);
  assert.equal(lip.length, 15);
  for (const { p } of lip) {
    down.ray.origin.set(p.x, 0, p.z);
    const [surface] = down.intersectObject(wall);
    // The first hit must be the crown, not the adjoining shoulder.
    const burial = surface.point.y - p.y;
    assert.ok(burial > 0.01 && burial < 0.1);
  }
  function check(x, y, z) {
    const eye = new Vector3(x, y, z),
      result = eye.clone();
    collide(result);
    assert.ok(
      eye.distanceTo(result) < 0.001 && y > floor(x, z) + 0.68,
      eye.toArray().join(", "),
    );
  }
  for (const y of [-18, -12])
    for (let x = -26; x <= -16; x += 0.125) check(x, y, -6);
  for (let y = -18; y <= -4; y += 0.125) check(-16, y, -6);
  for (const [, x, depth, z] of site.points) check(x, -depth, z);
});
