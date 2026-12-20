import assert from "node:assert/strict";
import { test } from "node:test";
import { PerspectiveCamera, Scene, Vector3 } from "three";
import {
  chaseArm,
  clearsKick,
  createChaseOrbit,
  frameFins,
  createChaseClearance,
} from "../src/controls/diver-contact.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";

const level = { heading: 0, pitch: 0 };
const dt = 1 / 60;

test("looking down at the waterline preserves an underwater arm clear of the kick", () => {
  const eye = new Vector3();
  for (const depth of [0, 0.06, 0.22, 0.9, 1.4]) {
    const diver = new Vector3(0, -depth, 0);
    for (const angle of [-0.6, -0.85, -1.05]) {
      chaseArm(eye, angle, 0, 0, 16 / 9, depth);
      eye.add(diver);
      assert.ok(eye.y <= -0.1299 && eye.distanceTo(diver) > 3.5);
      assert.ok(clearsKick(eye, diver, level));
    }
  }
});

test("the shared Sail Rock waterline pose swings clear of the wall and frames both blades", () => {
  const site = sites.find((s) => s.name === "Sail Rock");
  const floor = createFloor(site);
  const collide = createLandmarks(new Scene(), site, floor, generator(911));
  const probe = new Vector3();
  const blocked = (point) => {
    probe.copy(point);
    collide(probe);
    return (
      point.y < floor(point.x, point.z) + 0.35 ||
      probe.distanceToSquared(point) > 0.0001
    );
  };
  const place = createChaseOrbit(blocked);
  const diver = new Vector3(-11.667, -0.904, -6.183);
  const pose = { heading: -0.56689, pitch: 0 };
  const arm = new Vector3();
  const camera = new PerspectiveCamera(58, 16 / 9, 0.048, 650);
  const shoulder = chaseArm(
    arm,
    -0.59577,
    pose.heading,
    0,
    camera.aspect,
    -diver.y,
  );
  const swing = place(camera.position, diver, arm, pose, 0);
  assert.ok(camera.position.distanceTo(diver) > 3.5);
  assert.ok(clearsKick(camera.position, diver, pose));
  assert.ok(camera.position.y < -0.12);
  for (let i = 1; i <= 19; i++)
    assert.ok(!blocked(diver.clone().lerp(camera.position, i / 19)));

  const up = new Vector3(0, 1, 0);
  const target = new Vector3(0, -0.203, 0.16 + Math.sin(swing) ** 2)
    .applyAxisAngle(up, -pose.heading)
    .add(diver);
  frameFins(target, camera.position, diver, pose, shoulder, camera.fov);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  for (const side of [-1, 1]) {
    for (const [x, y, z] of [
      [0.25, -0.14, 2.02],
      [0.8, 0.31, 1.56],
      [0, 0, 0],
    ]) {
      const point = new Vector3(x * side, y, z)
        .applyAxisAngle(up, -pose.heading)
        .add(diver)
        .project(camera);
      assert.ok(
        Math.abs(point.x) < 0.8 &&
          Math.abs(point.y) < 0.8 &&
          point.z > 0 &&
          point.z < 1,
      );
    }
  }
});

test("the orbit eases back after clearing a wall and resets on teleport", () => {
  const player = new Vector3(0, -10, 0);
  const arm = new Vector3(0, 0, 4);
  const eye = new Vector3();
  let wall = true;
  const place = createChaseOrbit(
    (point) => wall && point.z > 2 && Math.abs(point.x) < 0.8,
  );
  const initial = place(eye, player, arm, level, 0);
  assert.ok(Math.abs(initial) > 0.3 && clearsKick(eye, player, level));
  wall = false;
  const returning = place(eye, player, arm, level, dt);
  assert.ok(Math.abs(returning) < Math.abs(initial) && initial * returning > 0);
  assert.equal(place(eye, player, arm, level, 0), 0);
  assert.deepEqual(eye, new Vector3(0, -10, 4));
});

test("a close side view is usable but a lens inside the fin sweep is unsafe", () => {
  const player = new Vector3(0, -8, 0);
  assert.ok(clearsKick(new Vector3(1.9, -8, 0), player, level));
  assert.ok(!clearsKick(new Vector3(0, -8, 1.9), player, level));
  assert.ok(
    !clearsKick(new Vector3(0, -6, 0), player, {
      heading: 0,
      pitch: -Math.PI / 2,
    }),
  );
  const eye = new Vector3();
  const alcove = createChaseOrbit(
    (point) => point.distanceTo(player) > (Math.abs(point.x) < 0.4 ? 2.7 : 2.4),
  );
  alcove(eye, player, new Vector3(0, 0, 4), level, 0);
  assert.ok(clearsKick(eye, player, level));
});

test("both extremes of the frog kick stay in frame on open-water turns and descents", () => {
  const p = new Vector3(7, -9, -13);
  const x = new Vector3(1, 0, 0),
    y = new Vector3(0, 1, 0);
  // Blade corners at full extension and at the widest part of the catch.
  const corners = [
    [0.25, -0.14, 2.02],
    [0.8, 0.31, 1.56],
  ];
  for (const aspect of [16 / 9, 1, 0.46]) {
    const camera = new PerspectiveCamera(
      aspect < 1 ? 70 : 58,
      aspect,
      0.048,
      650,
    );
    for (const heading of [0, 0.85, -2.21]) {
      for (const [chase, pitch] of [
        [0, 0],
        [-0.16, -0.1],
        [-0.63, 0],
        [0.65, 0.61],
        [0, 1.02],
        [-0.82, -0.65],
      ]) {
        const shoulder = chaseArm(
          camera.position,
          chase,
          heading,
          pitch,
          aspect,
          -p.y,
        );
        camera.position.add(p);
        const target = new Vector3(0, -0.03, -0.45)
          .applyAxisAngle(y, -heading)
          .add(p);
        const eye = camera.position.clone();
        frameFins(
          target,
          camera.position,
          p,
          { pitch, heading },
          shoulder,
          camera.fov,
        );
        assert.deepEqual(
          camera.position,
          eye,
          "framing must preserve collision clearance",
        );
        camera.lookAt(target);
        camera.updateMatrixWorld();
        for (const side of [-1, 1])
          for (const [w, h, z] of corners) {
            const q = new Vector3(w * side, h, z)
              .applyAxisAngle(x, pitch)
              .applyAxisAngle(y, -heading)
              .add(p)
              .project(camera);
            assert.ok(
              Math.abs(q.x) < 0.94 &&
                Math.abs(q.y) < 0.94 &&
                q.z < 1 &&
                q.z > 0,
              JSON.stringify({ aspect, chase, pitch, heading, q }),
            );
          }
      }
    }
  }
});

test("a distant guide leaves the requested camera arm unchanged", () => {
  const clear = createChaseClearance();
  const player = new Vector3(2, -10.6, 22);
  const lead = new Vector3(-2, -1.16, 16.78);
  for (const reach of [3.6, 3.85, 3.1, 2, 4]) {
    const eye = new Vector3(-0.34, -0.01, 0.94).setLength(reach).add(player);
    const expected = eye.clone();
    clear(eye, player, lead, level, dt);
    assert.deepEqual(eye, expected);
  }
});

test("the lens clears the guide, eases back and respects a nearer wall", () => {
  const clear = createChaseClearance();
  const player = new Vector3(0, -11, 0);
  const lead = new Vector3(0, -11, 3.7);
  const eye = new Vector3(0, -11, 4);
  clear(eye, player, lead, level, dt);
  assert.ok(eye.z > 2.9 && eye.z < 3.3);
  assert.deepEqual(player, new Vector3(0, -11, 0));
  assert.deepEqual(lead, new Vector3(0, -11, 3.7));
  lead.x = 20;
  let last = eye.z;
  for (let i = 0; i < 25; i++) {
    eye.z = 4;
    clear(eye, player, lead, level, dt);
    assert.ok(eye.z > last && eye.z < 4);
    last = eye.z;
  }
  eye.z = 1.4;
  clear(eye, player, lead, level, dt);
  assert.equal(eye.z, 1.4);
  eye.z = 4;
  clear(eye, player, lead, level, dt);
  assert.equal(eye.z, 4);
});

test("vertical fins can cross the lens even when the mask is well clear", () => {
  const clear = createChaseClearance();
  const eye = new Vector3(0, 0, 4);
  const player = new Vector3();
  const lead = new Vector3(0, 1.84, 4);
  clear(eye, player, lead, { heading: 0, pitch: Math.PI / 2 }, dt);
  assert.ok(eye.z < 3.4);
  // A teleport resets the camera without carrying over the return spring.
  eye.z = 4;
  clear(eye, player, lead, level, 0);
  assert.equal(eye.z, 4);
});
