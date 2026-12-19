import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { sites } from "../src/sites/sites.js";
import { createFloor } from "../src/environment/terrain.js";

test("the southeast Richelieu shelf has passing fusiliers outside its glassfish", () => {
  const site = { ...sites.find((s) => s.index === 0), fog: 1 / 24 };
  const floor = createFloor(site);
  const scene = new T.Scene();
  const marine = createMarineLife(scene, site, floor);
  const camera = new T.PerspectiveCamera(63, 16 / 9, 0.048, 650);
  camera.position.set(34.434, -10.645, 22.807);
  camera.rotation.set(-0.35986, -0.7457, 0, "YXZ");
  camera.updateMatrixWorld();
  const frustum = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    ),
  );
  const flow = new T.Vector3(-0.106, 0, 0.227);
  const p = new T.Vector3();
  const matrix = new T.Matrix4();
  for (const density of [1, 0]) {
    marine(40.5, camera, camera.position, flow, density);
    let glass = 0,
      fusiliers = 0;
    for (const m of scene.children) {
      if (!m.visible || !m.isInstancedMesh) continue;
      if (m.name !== "Glassfish" && m.name !== "Yellowback fusilier") continue;
      for (let j = 0; j < m.count; j++) {
        m.getMatrixAt(j, matrix);
        p.setFromMatrixPosition(matrix);
        if (!frustum.containsPoint(p) || p.distanceTo(camera.position) > 24)
          continue;
        assert.ok(p.y > floor(p.x, p.z));
        if (m.name === "Glassfish" && p.x < 41) glass++;
        if (m.name === "Yellowback fusilier" && p.x > 41) fusiliers++;
      }
    }
    // These thresholds protect the Showcase composition, not real counts.
    assert.ok(density ? glass > 500 && fusiliers > 100 : !glass && !fusiliers);
  }
});
