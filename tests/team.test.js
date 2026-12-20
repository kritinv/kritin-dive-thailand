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
import { specials } from "../src/sites/views.js";

function entry([x, z]) {
  return [new Vector3(x - 2.4, -0.29, z + 14), new Vector3(x, 2.8, z + 8.4)];
}

test("one guide treads water clear of the jump and waits for the manual diver", () => {
  const floor = () => -30,
    site = { points: [["Reef", 13, 12, 5]] };
  const team = createTeam(site, floor, () => {}, { buoy: [0, 0] }, [0]);
  const positions = entry([0, 0]),
    [guide, player] = positions;
  const current = new Vector3(0.19, 0, 0.08);
  const start = guide.clone(),
    deck = player.clone();
  const dt = 1 / 30;
  let effort = 0;
  for (let i = 0; i < 1800; i++) {
    const poses = team.step(dt, i * dt, positions, 1, current, 0.67, true);
    assert.equal(poses.length, 2);
    assert.equal(poses[1], null);
    assert.ok(deck.equals(player));
    assert.ok(Number.isFinite(poses[0].stroke.phase));
    effort = Math.max(effort, Math.abs(poses[0].stroke.side));
    assert.ok(guide.y > -0.65 && guide.y < 0.22);
    assert.ok(guide.distanceTo(start) < 1.64);
    assert.ok(Math.hypot(guide.x, guide.z - 11.35) > 2.1);
    assert.equal(team.count, 0);
  }
  assert.ok(effort > 0.08);
  player.set(0, -0.12, 11.35);
  const entered = player.clone();
  for (let i = 0; i < 30 * 65; i++) {
    team.step(dt, 60 + i * dt, positions, 1, current, 0.19, false);
    if (i < 145) assert.ok(guide.y > -0.55);
    assert.ok(entered.equals(player));
  }
  assert.ok(team.complete);
  assert.ok(guide.distanceTo(new Vector3(13, -12, 5)) < 1.3);
  team.reset();
  assert.equal(team.count, 0);
  assert.equal(team.target, 0);
  assert.ok(!team.complete);
});

test("the guide clears a ledge along the line and turns independently of the player", () => {
  const floor = (x, z) => (Math.abs(x) < 3 && z > 14 ? -11 : -30);
  const team = createTeam(
    { index: 6, points: [["Target", 18, 15, 4]] },
    floor,
    () => {},
    { buoy: [0, 0] },
    [0],
  );
  const positions = entry([0, 0]),
    current = new Vector3();
  let descended = false;
  for (let i = 0; i < 3600 && !team.complete; i++) {
    positions[1].set(150, -14, 150 + i * 0.02);
    const player = positions[1].clone();
    team.step(1 / 30, i / 30, positions, 1, current, -0.7, false);
    const { x, y, z } = positions[0];
    if (y < -9 && Math.abs(x + 0.82) < 1 && Math.abs(z - 15.5) < 1)
      descended = true;
    assert.ok(y >= floor(x, z) + 0.68);
    assert.ok(player.equals(positions[1]));
  }
  assert.ok(descended && team.complete);
});

test("a regroup freezes the route in flowing water, then the guide resumes above the coral", () => {
  const site = { points: [["Reef", 12, 9, 0]] };
  const colony = new Vector3(12, -9, 0);
  const contact = { contains: (p) => p.distanceTo(colony) < 0.45 };
  const team = createTeam(
    site,
    () => -25,
    () => {},
    {},
    [0],
    contact,
  );
  const guide = new Vector3(0, -9, 0),
    diver = new Vector3(1, -8, 7);
  const flow = new Vector3(0.2, 0, 0.17);
  const step = (t, wait) =>
    team.step(1 / 30, t / 30, [guide, diver], 1, flow, 0, false, wait)[0];
  assert.ok(team.blocked(colony));
  assert.ok(team.stops[0].position.y > colony.y);
  assert.ok(team.clear(guide, team.stops[0].position, 0.55, 0.14));
  for (let i = 0; i < 100; i++) step(i, false);
  const start = guide.clone();
  const phase = step(100, true).stroke.phase;
  for (let i = 101; i < 700; i++) {
    step(i, true);
    assert.ok(guide.equals(start));
    assert.equal(team.index, 0);
  }
  assert.ok(step(700, true).stroke.phase > phase);
  for (let i = 701; i < 1900; i++) {
    step(i, false);
    assert.ok(!contact.contains(guide));
  }
  assert.ok(team.complete && team.holding);
  assert.equal(team.index, 1);
  assert.ok(diver.equals(new Vector3(1, -8, 7)));
  team.reset();
  assert.ok(!team.holding);
  assert.equal(team.index, 0);
});

// Integrate the same floor, solid hulls, navigable openings, boat position
// and current presets used in the game, without the shoreline renderer.
for (const source of sites) {
  test("solo guide visits every stop at " + source.name, () => {
    const site = { ...source },
      scene = new Scene();
    const floor = createFloor(site),
      collide = createLandmarks(scene, site, floor, generator(911));
    site.boat = mooring(site, floor, collide);
    site.dock = harbor(site, floor);
    site.coastBlocked = () => false;
    const nav = createNavigation(site, floor, collide, scene);
    const { order } = routes[site.index],
      team = createTeam(site, floor, collide, nav, order);
    const [, , , , heading, pitch] = specials[site.index];
    assert.ok(
      team.stops.some((stop) => stop.yaw === heading && stop.pitch === pitch),
      "includes the site's signature viewpoint",
    );
    const names = team.stops.map((stop) => stop.name);
    assert.ok(names.every(Boolean));
    assert.equal(new Set(names).size, names.length);
    assert.deepEqual(
      team.stops.filter((s) => s.landmark !== null).map((s) => s.landmark),
      order,
    );
    const positions = entry(nav.buoy),
      [guide, player] = positions;
    const old = guide.clone(),
      probe = new Vector3(),
      manual = player.clone();
    const { direction, current } = defaults(site);
    const a = (direction * Math.PI) / 180,
      flow = new Vector3();
    const dt = 1 / 30;
    let previousHeading,
      arrived = 0,
      holdUntil = -Infinity,
      lastStop = -Infinity;
    const visited = [];
    for (let frame = 0; frame < 800 * 30 && !team.complete; frame++) {
      const t = frame * dt;
      const aboard = t < 5;
      if (frame === 150) player.set(site.boat[0], -0.12, site.boat[1] + 11.35);
      manual.copy(player);
      const speed = current * (1 + 0.16 * Math.sin(0.49 * t));
      flow.set(Math.sin(a) * speed, 0, -Math.cos(a) * speed);
      const target = team.target;
      const [pose] = team.step(dt, t, positions, 1, flow, 0, aboard);
      if (team.index !== arrived) {
        const stop = team.stops[arrived++];
        assert.equal(team.index, arrived);
        assert.ok(team.holding);
        const scenic = stop.yaw !== undefined;
        assert.ok(guide.distanceTo(stop.position) < (scenic ? 1.05 : 2.3));
        holdUntil = t + (scenic ? 8 : 4);
      }
      if (t < holdUntil) assert.ok(team.holding, "pauses at each stop");
      assert.ok(player.equals(manual));
      assert.ok(guide.distanceTo(old) < dt * 3, "continuous motion");
      if (previousHeading != null)
        assert.ok(
          Math.abs(previousHeading - pose.heading) < dt * 1.47,
          "bounded turns",
        );
      previousHeading = pose.heading;
      old.copy(guide);
      assert.ok(guide.y >= floor(guide.x, guide.z) + 0.67 && guide.y <= 0.22);
      assert.ok(guide.y <= -2 || !nav.underHull(guide.x, guide.z));
      if (frame % 12 === 0) {
        probe.copy(guide);
        collide(probe);
        assert.ok(probe.distanceTo(guide) < 0.001);
      }
      if (visited.length < team.count) {
        visited.push(target);
        const [, x, d, z] = site.points[target];
        assert.ok(guide.distanceTo(new Vector3(x, -d, z)) < 3.1);
        assert.ok(t - lastStop > 4, "time to inspect the stop");
        lastStop = t;
      }
    }
    assert.deepEqual(visited, order);
    assert.equal(arrived, team.stops.length);
    assert.ok(team.complete && team.holding);
  });
}
