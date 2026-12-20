import assert from "node:assert/strict";
import { test } from "node:test";
import { Bone, PerspectiveCamera, Scene, Vector3 } from "three";
import { maskFov } from "../src/controls/mask-view.js";
import { createScooter } from "../src/divers/scooter.js";

test("the scooter has one protected, throttle-driven impeller and no extra material passes", () => {
  const scene = new Scene();
  const { body, rotor, update } = createScooter(scene);
  assert.equal(body.visible, false);
  assert.equal(body.children.length, 3);
  assert.equal(new Set(body.children.map((m) => m.material)).size, 1);
  const p = rotor.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    assert.ok(Math.hypot(p.getX(i), p.getY(i)) < 0.125);
    assert.ok(p.getZ(i) > -0.035 && p.getZ(i) < 0.032);
  }
  const stroke = { scooter: 1, throttle: 0 };
  const camera = new PerspectiveCamera();
  const diver = new Vector3();
  const step = () => update(camera, diver, 0, 0, false, stroke, 1 / 60);
  step();
  assert.equal(rotor.rotation.z, 0);
  stroke.throttle = 1;
  for (let i = 0; i < 12; i++) step();
  const start = rotor.rotation.z;
  step();
  const spin = rotor.rotation.z - start;
  stroke.throttle = 0;
  step();
  const coast = rotor.rotation.z - start - spin;
  assert.ok(coast > 0 && coast < spin);
  stroke.scooter = 0;
  step();
  assert.equal(body.visible, false);
});

test("both grips stay in the lower mask and switch to the avatar's banked frame in chase view", () => {
  const scene = new Scene();
  const { body, update } = createScooter(scene);
  const stroke = { scooter: 1, throttle: 1, bank: 0.4, look: 0.3 };
  const diver = new Vector3(-20, -12, 5);
  const camera = new PerspectiveCamera();
  camera.position.copy(diver);
  camera.rotation.set(-0.25, 0.7, 0.04, "YXZ");
  camera.updateMatrixWorld();
  for (const aspect of [0.49, 1, 1.6, 2.4]) {
    camera.aspect = aspect;
    camera.fov = maskFov(aspect, 1);
    camera.updateProjectionMatrix();
    update(camera, diver, -0.7, -0.25, false, stroke, 1 / 60);
    for (const side of [-1, 1]) {
      const grip = body
        .localToWorld(new Vector3(0.22 * side, 0.053, 0))
        .project(camera);
      assert.ok(side * grip.x > 0.15 && side * grip.x < 0.95);
      assert.ok(grip.y > -0.95 && grip.y < -0.4);
    }
  }
  const spine = new Bone();
  spine.position.copy(diver);
  spine.scale.setScalar(0.94);
  spine.rotation.set(0.29, -0.32, 0.09, "YXZ");
  spine.updateMatrixWorld();
  scene.userData.viewDiver = { spine };
  update(camera, diver, -0.7, -0.25, true, stroke, 1 / 60);
  for (const side of [-1, 1]) {
    const grip = body.localToWorld(new Vector3(side * 0.22, 0.053, 0));
    const target = spine.localToWorld(new Vector3(side * 0.22, -0.25, -0.31));
    assert.ok(grip.distanceTo(target) < 1e-6);
  }
  assert.equal(body.children.filter((m) => m.visible).length, 2);
  update(camera, diver, -0.7, -0.25, true, stroke, 1 / 60, false);
  assert.equal(body.visible, false);
});
