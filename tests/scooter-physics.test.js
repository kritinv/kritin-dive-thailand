import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import {
  createSwimmer,
  finStroke,
  swimPace,
} from "../src/controls/swimming.js";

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
        swimPace(pace, powered),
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
    assert.ok(-velocity.z > 0 && -velocity.z < 0.51);
    move(3 * fps - 1);
    assert.ok(Math.abs(-velocity.z - 7.728) < 1e-5);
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
  assert.ok(Math.max(...distances) - Math.min(...distances) < 0.2);
});

test("W adds thrust, S brakes without reversing, and fins settle into a glide", () => {
  const { swimmer, move } = dive();
  const { velocity, stroke } = swimmer;
  move(180, { forward: 1, side: 1, pace: 8 });
  assert.ok(Math.abs(-velocity.z - (0.92 * 16) / Math.SQRT2) < 0.01);
  assert.ok(Math.abs(velocity.x - (0.52 * 16) / Math.SQRT2) < 0.01);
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
  assert.ok(position.distanceTo(anchor) < 0.13);
  assert.ok(swimmer.velocity.x < 0.32 && -swimmer.velocity.z > 7.6);
  move(240, { heading, pitch: -0.55 });
  assert.ok(swimmer.velocity.x > 6.5 && Math.abs(swimmer.velocity.z) < 0.1);
  assert.ok(Math.abs(swimmer.velocity.y + Math.sin(0.55) * 0.84 * 8.5) < 0.01);
  move(120, { heading, lift: 1, pace: 8 });
  assert.ok(Math.abs(swimmer.velocity.y - 13.04) < 0.001);
});

test("Shift restores straight ascents and descents regardless of camera pitch", () => {
  for (const pace of [1, 2, 4, 8]) {
    assert.equal(swimPace(pace, false), pace);
    for (const lift of [-1, 1]) {
      const { move, position, swimmer } = dive(90);
      const command = { lift, pace, pitch: -lift * 0.75 };
      move(90, command);
      // One second from rest in the original, pre-scooter simulation.
      const target = pace === 8 ? [12.5, 11.98] : [7.71, 7.39];
      assert.ok(
        Math.abs((position.y + 12) * lift - target[+(lift > 0)]) < 0.015,
      );
      move(90, command);
      const limit = (pace === 8 ? 16 : 10) * (lift > 0 ? 0.815 : -0.85);
      assert.ok(Math.abs(swimmer.velocity.y - limit) < 0.001);
      assert.deepEqual([position.x, position.z], [0, 0]);
      move(90, { ...command, lift: -lift });
      assert.ok(swimmer.velocity.y * lift < -8);
    }
  }
});

test("Shift plus W keeps long runs within two percent of pre-scooter speed", () => {
  for (const [pace, distance] of [
    [1, 91.04],
    [8, 147.03],
  ]) {
    const { move, position } = dive(90);
    move(900, { forward: 1, pace });
    assert.ok(Math.abs(-position.z / distance - 1) < 0.02);
  }
});
