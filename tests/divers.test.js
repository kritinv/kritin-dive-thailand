import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { createDivers } from "../src/divers/divers.js";
import { createSwimmer } from "../src/controls/swimming.js";

function buddies(floor = () => -40, collide = () => {}) {
  const site = { spawn: [0, 10, 0], heading: 0 };
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(65, 1.5, 0.04, 650);
  const player = new T.Vector3(0, -10, 0);
  const swimmer = createSwimmer();
  const update = createDivers(scene, site, floor, collide);
  const group = scene.children.filter((o) => o.name.startsWith("Buddy"));
  const current = new T.Vector3();
  function move(time, heading) {
    camera.position.copy(player);
    camera.rotation.set(0, -heading, 0, "YXZ");
    camera.updateMatrixWorld();
    update(time, player, heading, 0, 0, false, swimmer.stroke, current, camera);
  }
  move(0, 0);
  return { group, player, current, move, camera };
}

test("buddies turn, coast, reverse and follow without snapping to the player", () => {
  const { group, player, move, camera } = buddies();
  assert.equal(group.length, 4);
  const samples = group.map((o) => {
    const screen = o.position.clone().project(camera);
    assert.ok(
      o.visible &&
        Math.abs(screen.x) < 1 &&
        Math.abs(screen.y) < 1 &&
        screen.z < 1,
    );
    return { p: o.position.clone(), v: new T.Vector3(), yaw: o.rotation.y };
  });
  let coast = false,
    back = false,
    scull = false;
  const dt = 1 / 40;
  for (let frame = 1; frame < 1500; frame++) {
    if (frame === 830) player.set(30, -6, 12);
    move(frame * dt, frame < 200 ? 0 : frame < 500 ? Math.PI : -Math.PI / 4);
    group.forEach((o, i) => {
      const sample = samples[i],
        yaw = o.rotation.y;
      const v = o.position.clone().sub(sample.p).divideScalar(dt);
      assert.ok(v.length() < 1.98);
      assert.ok(Math.abs(sample.yaw - yaw) < 1.47 * dt);
      assert.ok(v.distanceTo(sample.v) < 5.8 * dt);
      if (frame > 60 && v.length() < 0.16) coast = true;
      if (-v.x * Math.sin(yaw) - v.z * Math.cos(yaw) < -0.24) back = true;
      if (Math.abs(v.x * Math.cos(yaw) - v.z * Math.sin(yaw)) > 0.29)
        scull = true;
      sample.p.copy(o.position);
      sample.v.copy(v);
      sample.yaw = yaw;
    });
  }
  assert.ok(coast && back && scull);
  assert.ok(group[0].position.distanceTo(player) < 25);
  assert.ok(group[3].position.distanceTo(player) > 25);
});

test("companions avoid a wall across the entry and respond to current", () => {
  const floor = (x, z) => (x > 5 && z < -1 ? -3 : -22);
  const { group, move, current } = buddies(floor, (p) => {
    if (p.z < -10.5 && p.z > -11.5) p.z = p.z < -11 ? -11.5 : -10.5;
  });
  const start = group[0].position.clone();
  current.set(-0.39, 0, -0.18);
  for (let frame = 1; frame <= 400; frame++) {
    move(frame / 20, Math.sin(frame * 0.01));
    for (const o of group) {
      const { x, y, z } = o.position;
      assert.ok(o.visible && y >= floor(x, z) + 0.65 && z >= -10.5);
    }
  }
  assert.ok(group[0].position.distanceTo(start) > 1);
});
