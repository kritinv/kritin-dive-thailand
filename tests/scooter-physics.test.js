import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import { createSwimmer, finStroke } from "../src/controls/swimming.js";

function dive(fps = 60) {
  const swimmer = createSwimmer();
  const position = new Vector3(0, -12, 0);
  const current = new Vector3();
  function move(
    frames,
    {
      heading = 0,
      pitch = 0,
      forward = 0,
      side = 0,
      lift = 0,
      pace = 1,
      powered = true,
    } = {},
  ) {
    for (let i = 0; i < frames; i++)
      swimmer.step(
        position,
        1 / fps,
        heading,
        pitch,
        forward,
        side,
        lift,
        pace,
        current,
        0,
        0,
        powered,
      );
  }
  return { swimmer, position, current, move };
}

test("the trigger alone spins up, pulls through the current and coasts on release", () => {
  const distances = [];
  for (const fps of [30, 60, 120]) {
    const { swimmer, position, current, move } = dive(fps);
    const { velocity, stroke } = swimmer;
    current.x = 0.3;
    move(1);
    assert.ok(stroke.scooter > 0 && stroke.scooter < 0.2);
    assert.ok(stroke.throttle > 0.8 && stroke.throttle < 0.9);
    assert.ok(-velocity.z > 0 && -velocity.z < 0.12);
    move(3 * fps - 1);
    assert.ok(-velocity.z > 3 && -velocity.z < 3.3);
    assert.ok(Math.abs(position.x - 0.9) < 1e-6);
    assert.equal(position.y, -12);
    distances.push(-position.z);
    move(fps / 2, { powered: false });
    assert.equal(stroke.throttle, 0);
    assert.ok(-velocity.z > 1 && -velocity.z < 2);
    assert.ok(stroke.scooter > 0 && stroke.scooter < 0.15);
    move(2 * fps, { powered: false });
    assert.ok(velocity.length() < 0.05);
    assert.equal(stroke.scooter, 0);
  }
  assert.ok(Math.max(...distances) - Math.min(...distances) < 0.1);
});

test("W adds thrust, S brakes without reversing, and fins settle into a glide", () => {
  const { swimmer, move } = dive();
  const { velocity, stroke } = swimmer;
  move(180, { forward: 1, side: 1, pace: 8 });
  assert.ok(-velocity.z > 3.5 && -velocity.z < 3.9);
  assert.ok(velocity.x > 0.2 && velocity.x < 0.5);
  assert.ok(stroke.scooter > 0.99 && stroke.glide > 0.99);
  assert.equal(stroke.throttle, 1);
  for (const leg of [-1, 1]) {
    const pose = finStroke(stroke, leg);
    assert.ok(pose.knee > -0.5 && Math.abs(pose.flex) < 0.001);
  }
  move(60, { forward: -1 });
  assert.equal(stroke.throttle, 0);
  assert.ok(velocity.z <= 0 && -velocity.z < 0.2);
  move(90, { forward: -1 });
  assert.ok(velocity.z <= 0 && velocity.length() < 0.002);
  swimmer.reset(0);
  assert.equal(stroke.scooter, 0);
  assert.equal(velocity.length(), 0);
});

test("scooter follows a turn without snapping and limits vertical speed", () => {
  const { swimmer, position, move } = dive();
  move(180);
  const anchor = position.clone();
  const heading = Math.PI / 2;
  move(1, { heading });
  assert.ok(position.distanceTo(anchor) < 0.08);
  assert.ok(swimmer.velocity.x < 0.1 && -swimmer.velocity.z > 3);
  move(240, { heading, pitch: -0.55 });
  assert.ok(swimmer.velocity.x > 2.5 && Math.abs(swimmer.velocity.z) < 0.1);
  assert.ok(swimmer.velocity.y < -0.6 && swimmer.velocity.y >= -0.85);
  move(120, { heading, lift: 1, pace: 8 });
  assert.ok(swimmer.velocity.y > 0.6 && swimmer.velocity.y <= 0.85);
});
