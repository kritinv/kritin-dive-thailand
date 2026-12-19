import assert from "node:assert/strict";
import { test } from "node:test";
import {
  followVelocity,
  formSchool,
  steerSchool,
} from "../src/marine/fish/schooling.js";
import { swimLane } from "../src/marine/fish/paths.js";

test("a vertical dart keeps its heading and kicks into the dive without rolling", () => {
  for (const direction of [1, -1]) {
    const state = new Float32Array(8);
    const p = { x: 0, y: -10, z: 0 };
    const tick = (dt) =>
      followVelocity(state, 0, p, dt, 0.45, -1.5, 0, 0, 0, 0, 12);
    tick(0);
    for (let i = 0; i < 90; i++) {
      p.y += (direction * 0.45) / 60;
      // Match a trajectory with tiny horizontal jitter from the lane sampler.
      p.x = i % 2 ? 1e-6 : 0;
      const previous = state[4];
      tick(1 / 60);
      assert.equal(state[3], -1.5);
      assert.equal(state[6], 0);
      assert.ok(Math.abs(state[4] - previous) <= 7.5 / 60 + 1e-6);
      if (i === 8) assert.ok(state[5] > 0.2);
    }
    assert.ok(Math.abs(state[4] - (direction * Math.PI) / 2) < 0.001);
    assert.ok(state[5] < 0.001);
    // Turn and settle back into level swimming after the vertical pass.
    for (let i = 0; i < 60; i++) {
      p.x += 0.45 / 60;
      tick(1 / 60);
    }
    assert.ok(Math.abs(state[3]) < 0.001 && Math.abs(state[4]) < 0.001);
  }
});

test("a sustained turn produces the same steering and tail effort across frame rates", () => {
  function swim(fps) {
    const state = new Float32Array(8);
    const p = { x: 0, y: -5, z: 0 };
    const tick = (dt) =>
      followVelocity(state, 0, p, dt, 0.45, 0, 0, 0, 0, 0, 12);
    tick(0);
    for (let i = 0; i < fps * 2; i++) {
      const angle = (2 * i) / fps;
      p.x += (Math.cos(angle) * 0.45) / fps;
      p.z += (Math.sin(angle) * 0.45) / fps;
      tick(1 / fps);
    }
    return state;
  }
  const low = swim(20),
    high = swim(120);
  assert.ok(low[5] > 0.1 && low[6] > 0.15);
  assert.ok(Math.abs(low[5] - high[5]) < 0.001);
  assert.ok(Math.abs(low[6] - high[6]) < 0.001);
});

test("passes, feeding routes and schools vary in curvature and clear the slope", () => {
  const bottom = (x, z) =>
    -14 + 1.5 * Math.cos(0.3 * x) + 0.8 * Math.sin(0.4 * z);
  const lengths = [];
  for (const kind of ["forage", "pass", "school"]) {
    const lane = swimLane(bottom, 0, 0, 0.4, 5, 13, 0.39, 0.4, 1.3, kind);
    lengths.push(lane.radius);
    let prev = { ...lane.sample(-0.01) },
      low = 1,
      high = 0;
    for (let i = 0; i < 640; i++) {
      const p = lane.sample(i * 0.01);
      assert.ok(Object.values(p).every(Number.isFinite));
      const turn = Math.abs(Math.sin(p.heading - prev.heading));
      low = Math.min(low, turn);
      high = Math.max(high, turn);
      assert.ok(p.y > bottom(p.x, p.z) + 1.18 && p.y < 0);
      assert.ok(Math.hypot(p.x - prev.x, p.z - prev.z) < 0.12);
      prev = { ...p };
    }
    assert.ok(high - low > 0.012, kind + " has constant curvature");
  }
  assert.equal(new Set(lengths).size, 3);
  assert.equal(
    swimLane(() => 0, 0, 0, 0, 3, 7, 0.25, 0.3, 0.8),
    undefined,
  );
});

test("fish respond to nearby alarm, keep their spacing and recover", () => {
  const create = () =>
    formSchool(
      [0, 1, 2, 3].map((i) => ({
        phase: i + 0.4,
        size: 0.31,
        along: 0.04 * i,
        side: 0,
        up: 0,
      })),
      5,
      1.4,
      0.4,
      0.93,
      1,
      false,
    );
  const calm = create(),
    alert = create();
  alert.fish[0].fleeSide = 0.86;
  for (let i = 0; i < 18; i++)
    for (const g of [calm, alert]) steerSchool(g, i / 60, 4);
  assert.ok(alert.fish[1].sway > calm.fish[1].sway + 0.01);
  assert.ok(calm.fish[0].surge < calm.fish[3].surge);
  for (let i = 18; i < 540; i++)
    for (const g of [calm, alert]) {
      steerSchool(g, i / 60, 4);
      for (const f of g.fish)
        assert.ok(
          Math.abs(f.sway) < 0.5 && Math.abs(f.vSide) <= g.speed * 0.57 * 2.21,
        );
    }
  assert.ok(alert.fish[0].fleeSide < 0.0001);
  assert.ok(Math.abs(alert.fish[1].sway - calm.fish[1].sway) < 0.025);
});
