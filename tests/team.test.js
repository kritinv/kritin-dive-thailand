import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Vector3 } from "three";
import { createTeam } from "../src/divers/team.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { mooring, harbor } from "../src/environment/ocean.js";
import { createNavigation } from "../src/controls/navigation.js";
import { defaults } from "../src/controls/conditions.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { routes } from "../src/sites/routes.js";

const formation = [
  [-0.82, 15.5],
  [0, 12.64],
  [-2.25, 13.2],
  [2.25, 13.2],
  [1.15, 15.1],
];
function crew([x, z], floor) {
  return formation.map(
    ([a, b]) =>
      new Vector3(x + a, Math.max(-3.8, floor(x + a, z + b) + 1.06), z + b),
  );
}

test("manual controls leave the selected swimmer untouched across handovers", () => {
  const floor = () => -40;
  const team = createTeam(
    { points: [["Reef", 20, 12, 5]] },
    floor,
    () => {},
    {},
    [0],
  );
  const positions = crew([0, 0], floor),
    current = new Vector3(0.18, 0, 0.08);
  let time = 0;
  for (const selected of [1, 0, 4, 2, 3]) {
    const start = positions.map((p) => p.clone());
    for (let frame = 0; frame < 60; frame++) {
      const poses = team.step(1 / 40, time, positions, selected, current, 0.67);
      time += 1 / 40;
      assert.equal(poses.length, 5);
      assert.ok(positions[selected].equals(start[selected]));
      for (let i = 0; i < 5; i++)
        if (i !== selected) {
          assert.ok(Number.isFinite(poses[i].stroke.phase));
          assert.ok(
            Number.isFinite(poses[i].heading + poses[i].pitch + poses[i].speed),
          );
        }
    }
    assert.ok(positions.some((p, i) => p.distanceTo(start[i]) > 0.25));
  }
});

test("the guide descends by the line and clears a ledge before turning", () => {
  const floor = (x, z) => (Math.abs(x) < 2 && z > 14 ? -11 : -30);
  const team = createTeam(
    { index: 6, points: [["Target", 18, 15, 4]] },
    floor,
    () => {},
    { buoy: [0, 0] },
    [0],
  );
  const positions = crew([0, 0], floor),
    current = new Vector3();
  let descended = false;
  for (let i = 0; i < 1600 && !team.complete; i++) {
    team.step(0.05, i * 0.05, positions, -1, current, 0);
    const { x, y, z } = positions[0];
    if (y < -9 && Math.abs(x + 0.82) < 1 && Math.abs(z - 15.5) < 1)
      descended = true;
    assert.ok(y >= floor(x, z) + 0.68);
  }
  assert.ok(descended && team.complete);
  team.reset();
  assert.equal(team.count, 0);
  assert.equal(team.target, 0);
});

// Use the same floor, solid hulls, navigable openings, boat position and
// current presets as the game. Skip the shoreline renderer and entry poses.
for (const source of sites) {
  test("guided route visits all five stops at " + source.name, () => {
    const site = { ...source },
      scene = new Scene();
    const floor = createFloor(site),
      collide = createLandmarks(scene, site, floor, generator(911));
    site.dock = harbor(site, floor);
    site.boat = mooring(site, floor, collide);
    site.coastBlocked = () => false;
    const nav = createNavigation(site, floor, collide, scene);
    const { order } = routes[site.index],
      team = createTeam(site, floor, collide, nav, order);
    const positions = crew(nav.buoy, floor),
      previous = positions.map((p) => p.clone());
    const { current, direction } = defaults(site),
      a = (direction * Math.PI) / 180;
    const flow = new Vector3(),
      visited = [];
    const dt = 1 / 30;
    for (let t = 0; t < 800 && !team.complete; t += dt) {
      const speed = current * (1 + 0.16 * Math.sin(0.49 * t));
      flow.set(Math.sin(a) * speed, 0, -Math.cos(a) * speed);
      const target = team.target;
      team.step(dt, t, positions, -1, flow, 0);
      if (team.count > visited.length) {
        visited.push(target);
        const [, x, d, z] = site.points[target];
        assert.ok(positions[0].distanceTo(new Vector3(x, -d, z)) < 3.1);
      }
      for (const [i, p] of positions.entries()) {
        assert.ok(p.distanceTo(previous[i]) < dt * 3, "continuous motion");
        previous[i].copy(p);
        assert.ok(p.y >= floor(p.x, p.z) + 0.67 && p.y <= 0.22);
        assert.ok(p.y <= -2 || !nav.underHull(p.x, p.z));
      }
    }
    assert.deepEqual(visited, order);
    assert.ok(team.complete);
    for (const p of positions)
      assert.ok(p.distanceTo(positions[0]) < 14, "team reached final stop");
  });
}
