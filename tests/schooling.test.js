import assert from "node:assert/strict";
import { test } from "node:test";
import { formSchool, steerSchool } from "../src/marine/fish/schooling.js";
import { swimLane } from "../src/marine/fish/paths.js";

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
