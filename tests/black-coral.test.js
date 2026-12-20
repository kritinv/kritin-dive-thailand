import assert from "node:assert/strict";
import { test } from "node:test";
import { Scene, PerspectiveCamera, Matrix4, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { sites } from "../src/sites/sites.js";

test("Ran Ped southern black coral grows on rock around 15 m below passing fusiliers", () => {
  const site = sites.find((s) => s.index === 41);
  const floor = createFloor(site);
  const scene = new Scene();
  const draw = createCoral(scene, site, floor, generator(648));
  const camera = new PerspectiveCamera(66, 1.6, 0.05, 160);
  camera.position.set(-12.6, -12.75, 50);
  camera.rotation.x = -0.34;
  draw(camera);
  const thicket = scene.userData.colonies.filter((c) => c.speciesIndex === 9);
  assert.ok(thicket.length >= 32);
  for (const { p } of thicket) {
    assert.ok(p.z > 35 && p.z < 58 && p.x > -20 && p.x < 10);
    assert.ok(floor.rock(p.x, p.z));
    assert.ok(p.y >= -16.1 && p.y <= -14);
  }
  assert.ok(!scene.userData.reefContact.contains(camera.position));
  const meshes = scene.children.filter(
    (m) => m.userData.reefLabel === "Black coral",
  );
  assert.equal(meshes.length, 3);
  assert.ok(meshes.reduce((n, m) => n + m.count, 0) > 25);
  const marine = createMarineLife(scene, site, floor);
  const matrix = new Matrix4();
  const position = new Vector3();
  for (const t of [0, 11, 35]) {
    marine(t, camera);
    let nearby = 0;
    for (const m of scene.children) {
      if (!m.visible || m.name !== "Yellowback fusilier") continue;
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, matrix);
        position.setFromMatrixPosition(matrix);
        if (
          Math.abs(position.x + 13) < 6 &&
          Math.abs(position.z - 44) < 3 &&
          position.y > -14
        )
          nearby++;
      }
    }
    assert.ok(nearby > 50, "Passing fusiliers: " + nearby);
  }
});

test("Ran Gai does not inherit the southern Ran Ped habitat", () => {
  const site = sites.find((s) => s.index === 42);
  const scene = new Scene();
  createCoral(scene, site, createFloor(site), generator(648));
  assert.ok(
    !scene.children.some((m) => m.userData.reefLabel === "Black coral"),
  );
});
