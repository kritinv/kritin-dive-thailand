import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import { createChaseClearance } from "../src/controls/diver-contact.js";

const level = { heading: 0, pitch: 0 };
const dt = 1 / 60;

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
