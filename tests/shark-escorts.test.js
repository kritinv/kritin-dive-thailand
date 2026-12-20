import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { sites } from "../src/sites/sites.js";
import { createFloor } from "../src/environment/terrain.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createEncounters } from "../src/marine/encounters.js";
import { pickLife } from "../src/ui/inspection.js";

function chumphon() {
  const site = { ...sites.find((s) => s.index === 6) };
  const settings = { month: 4, showcase: true };
  site.encounters = createEncounters(site, settings, () => 0.99);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(58, 1.5, 0.048, 650);
  const marine = createMarineLife(scene, site, createFloor(site));
  return { settings, scene, camera, marine };
}
const names = ["Remora", "Golden trevally"];
test("both escorts honor density and the host encounter without an independent roll", () => {
  const { settings, scene, camera, marine } = chumphon();
  for (const [time, density, showcase, count] of [
    [0, 1, true, 6],
    [1, 1, false, 0],
    [2, 0.5, true, 3],
    [3, 0, true, 0],
    [4, 1, true, 6],
  ]) {
    settings.showcase = showcase;
    marine(time, camera, camera.position, undefined, density);
    for (const name of names) {
      const mesh = scene.getObjectByName(name);
      assert.equal(mesh.count, count);
      assert.equal(mesh.visible, count > 0);
      assert.equal(
        marine.residents(density).some((f) => f.name === name),
        count > 0,
      );
      if (!count)
        assert.equal(
          marine.view(name, time, camera, camera.position, undefined, density),
          null,
        );
    }
  }
});

test("each escort can be found, framed and picked separately from the moving whale shark", () => {
  const { scene, camera, marine } = chumphon();
  for (const t of [0, 8, 22, 43]) {
    for (const name of names) {
      const [label, x, depth, z, yaw, pitch, fov] = marine.view(
        name,
        t,
        camera,
      );
      assert.equal(label, name);
      assert.ok([x, depth, z, yaw, pitch, fov].every(Number.isFinite));
      camera.position.set(x, -depth, z);
      camera.rotation.set(pitch, -yaw, 0, "YXZ");
      camera.fov = fov;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      marine(t, camera);
      const item = pickLife(scene, camera, 0, 0);
      assert.equal(item?.name, name);
      assert.ok(
        Math.abs(item.length - (name === "Remora" ? 0.47 : 0.211)) < 0.001,
      );
    }
  }
});

test("disc follows its station on the bent flank as the free school changes spacing", () => {
  const { scene, camera, marine } = chumphon();
  const remoras = scene.getObjectByName("Remora");
  const trevally = scene.getObjectByName("Golden trevally");
  const matrix = new T.Matrix4(),
    host = new T.Matrix4();
  const frames = [];
  for (const t of [0, 0.17, 0.29, 0.44, 1.3, 5, 17]) {
    marine(t, camera);
    const { group } = marine
      .contacts()
      .find(({ name }) => name === "Whale shark");
    group.mesh.getMatrixAt(0, host);
    const [x, z, c, s] = group.spine.sample(0.165, new Float32Array(4));
    remoras.getMatrixAt(0, matrix);
    const disc = new T.Vector3(0.286, 0.078, 0).applyMatrix4(matrix);
    const flank = new T.Vector3(
      x - 0.082 * s,
      0.013,
      z + 0.082 * c,
    ).applyMatrix4(host);
    assert.ok(flank.distanceTo(disc) < 0.0001);
    trevally.getMatrixAt(0, matrix);
    const leader = new T.Vector3().setFromMatrixPosition(matrix);
    trevally.getMatrixAt(1, matrix);
    frames.push(
      leader.distanceTo(new T.Vector3().setFromMatrixPosition(matrix)),
    );
  }
  assert.ok(Math.max(...frames) - Math.min(...frames) > 0.05);
});
