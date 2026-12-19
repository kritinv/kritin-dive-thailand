import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Scene, Vector3 } from "three";
import { sites } from "../src/sites/sites.js";
import { specials } from "../src/sites/views.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";

test("King Cruiser has a fallen wheelhouse, an open aft roof and accessible chart views", () => {
  const site = sites.find((s) => s.index === 9);
  const scene = new Scene();
  const collide = createLandmarks(
    scene,
    site,
    createFloor(site),
    generator(911),
  );
  // The first batch contains the same solid triangles as the diver collider.
  const wreck = scene.children[0];
  wreck.geometry.computeBoundingBox();
  const peak = -wreck.geometry.boundingBox.max.y;
  assert.ok(peak >= 16 && peak <= 18);
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  const depth = (x, z) => {
    ray.ray.origin.set(x, 0, z);
    return ray.intersectObject(wreck, false)[0]?.distance;
  };
  assert.ok(depth(0, -21) > 16 && depth(0, -21) < 18, "crushed bridge");
  for (const x of [-9, 9]) assert.ok(depth(x, 19) < 18, "surviving roof edge");
  for (const x of [-3, 3])
    assert.ok(depth(x, 17) > 20 && depth(x, 17) < 21, "exposed seating");
  for (const z of [17, 21, 26])
    assert.ok(depth(0, z) > 21 && depth(0, z) < 21.3, "open aisle");
  for (const [name, x, d, z] of [...site.points, specials[9]]) {
    const target = new Vector3(x, -d, z);
    const player = target.clone();
    collide(player);
    assert.ok(player.distanceTo(target) < 0.001, name);
  }
});
