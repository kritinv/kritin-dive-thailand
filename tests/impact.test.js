import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Scene, PerspectiveCamera } from "three";
import { createImpactMeter } from "../src/controls/impact.js";
import { createDivers } from "../src/divers/divers.js";
import { createSwimmer } from "../src/controls/swimming.js";

const origin = new Vector3();
const wall = new Vector3(0, 0, -0.01);
const velocity = new Vector3(0, 0, -1);

test("A sustained impact costs health once until the swimmer separates", () => {
  const health = createImpactMeter();
  const hit = () => health.resolve(0.016, wall, origin, velocity);
  const loss = hit();
  assert.ok(loss > 0);
  for (let i = 0; i < 300; i++) assert.equal(hit(), 0);
  assert.equal(health.hp, 100 - loss);
  health.resolve(0.6, origin, origin, velocity);
  assert.equal(hit(), loss);
});

test("No damage from glancing motion, trim, current alone or stationary teleports", () => {
  const health = createImpactMeter();
  for (const v of [
    origin,
    new Vector3(6, 0, 0),
    new Vector3(0, 0, -0.15),
    new Vector3(0, 0, 1),
  ]) {
    assert.equal(health.resolve(0.02, wall, origin, v), 0);
  }
  assert.equal(health.resolve(0, wall, origin, velocity), 0);
  assert.equal(health.hp, 100);
});

test("Faster collisions cost more, stop at zero HP and reset with a new dive", () => {
  const health = createImpactMeter();
  const damage = (speed) => {
    health.resolve(2, origin, origin, origin);
    return health.resolve(
      0.02,
      wall,
      origin,
      velocity.clone().multiplyScalar(speed),
    );
  };
  assert.ok(damage(0.5) < damage(4));
  for (let i = 0; i < 10; i++) damage(5);
  assert.equal(health.hp, 0);
  assert.equal(damage(4), 0);
  health.reset();
  assert.equal(health.hp, 100);
});

test("The hand light follows the glove and points at the reef independently of the chase camera", () => {
  const scene = new Scene(),
    camera = new PerspectiveCamera(60, 1.6, 0.04, 600);
  const animate = createDivers(
    scene,
    { spawn: [0, 10, 0], heading: 0 },
    () => -40,
    () => {},
  );
  const { diveLamp: lamp, player } = scene.userData;
  const eyes = new Vector3(0, -10, 0);
  const swimmer = createSwimmer();
  scene.userData.usingLight = true;
  for (const yaw of [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5]) {
    animate(1, eyes, yaw, 0, 0, true, swimmer.stroke, origin, camera);
    lamp.update(true, true, eyes, yaw, 0, camera, 1);
    const wrist = lamp.hand.getWorldPosition(new Vector3());
    assert.ok(wrist.distanceTo(lamp.body.position) < 0.1);
    const forward = new Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
    assert.ok(lamp.axis.dot(forward) > 0.96);
    assert.ok(lamp.lens.clone().sub(eyes).dot(lamp.axis) > 0);
    assert.equal(player.material.userData.excludeBeam, true);
  }
  const target = new Vector3(-2.6, -9, -5);
  lamp.update(true, false, eyes, 0, 0, camera, 0, false, target);
  assert.ok(target.clone().sub(lamp.lens).normalize().dot(lamp.axis) > 0.99999);
  lamp.update(true, false, eyes, 0, 0, camera, 0, true);
  assert.ok(lamp.axis.z < -0.86);
  assert.equal(lamp.body.visible, false);
  lamp.update(false, true, eyes, 0, 0, camera, 0);
  assert.equal(lamp.body.visible, false);
});
