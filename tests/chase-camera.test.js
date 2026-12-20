import assert from "node:assert/strict";
import { test } from "node:test";
import { PerspectiveCamera, Vector3 } from "three";
import {
  chaseArm,
  frameFins,
  createChaseClearance,
} from "../src/controls/diver-contact.js";

const level = { heading: 0, pitch: 0 };
const dt = 1 / 60;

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
