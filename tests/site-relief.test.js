import assert from "node:assert/strict";
import { test } from "node:test";
import { DoubleSide, Raycaster, Scene, Vector3 } from "three";
import { sites } from "../src/sites/sites.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { specials, extraViews } from "../src/sites/views.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createCoast } from "../src/environment/coast.js";
import { harbor } from "../src/environment/ocean.js";

test("Hin Daeng shows three separate low rocks above the waterline", () => {
  const site = { ...sites.find((s) => s.index === 4) };
  const floor = createFloor(site);
  site.dock = harbor(site, floor);
  const scene = new Scene();
  createCoast(scene, site, floor);
  const mesh = scene.getObjectByName("Sea cliffs");
  const positions = mesh.geometry.attributes.position;
  // The rough upper surface extends above the smoother collision terrain.
  // Compare its height in each summit area, not just at the reef centres.
  const rocks = [
    [0, 1],
    [8, -6],
    [-7, -9],
  ];
  for (const [x, z] of rocks) {
    assert.ok(floor(x, z) > 0.25);
    let high = -Infinity;
    for (let i = 0; i < positions.count; i++) {
      const dx = positions.getX(i) + site.dock[0] - x;
      const dz = positions.getZ(i) + site.dock[1] - z;
      if (Math.hypot(dx, dz) < 4) high = Math.max(high, positions.getY(i));
    }
    assert.ok(
      high >= 1.8 && high <= 3.5,
      `Rock at (${x}, ${z}) reaches ${high} m`,
    );
    for (const [u, v] of rocks)
      if (x !== u) assert.ok(floor((x + u) / 2, (z + v) / 2) < -1);
  }
});

test("Koh Bon's wall stop is on the steep southern face", () => {
  const site = sites.find((s) => s.index === 1);
  const floor = createFloor(site);
  const [, x, depth, z] = site.points.find(([label]) => label === "South wall");
  assert.ok(z > 0);
  assert.ok(Math.abs(15 + floor(x, z)) < 0.5);
  assert.ok(floor(x, z - 5) > -depth);
  assert.ok(floor(x, z + 5) < -depth - 12);
});

test("Chumphon's southwest rocks stay below the main anemone crest", () => {
  const site = sites.find((s) => s.index === 6);
  const floor = createFloor(site);
  const [, x, depth, z] = site.points.find(
    ([name]) => name === "Barracuda Rock",
  );
  const [, ax, , az] = site.points.find(([name]) => name === "Anemone garden");
  assert.ok(x < ax && z > az);
  assert.ok(floor(x, z) < -depth - 1.12);
  for (let u = x - 7; u <= x + 10; u += 0.5)
    for (let v = z - 10; v <= z + 9; v += 0.5)
      assert.ok(floor(u, v) < floor(ax, az));
});

test("Chumphon's western arch and northeastern shelf shelter the chart stops above the northern basin", () => {
  const site = sites.find((s) => s.index === 6);
  const floor = createFloor(site);
  const scene = new Scene();
  createLandmarks(scene, site, floor, generator(911));
  const rock = scene.children.find((mesh) => mesh.material.userData.reefWall);
  // Read both faces of the same solid mesh used for collisions.
  rock.material.side = DoubleSide;
  for (const [stop, roof, bed] of [
    ["West swim-through", 22.9, 30.2],
    ["Grouper ledge", 18.8, 25.4],
  ]) {
    const [, x, depth, z] = site.points.find(([name]) => name === stop);
    assert.ok(stop === "Grouper ledge" ? x > 0 && z < 0 : x < 0);
    const ray = new Raycaster(new Vector3(x, 0, z), new Vector3(0, -1, 0));
    const faces = ray.intersectObject(rock, false).map((hit) => hit.distance);
    const overhead = faces.filter((d) => d < depth).at(-1);
    const below = Math.min(-floor(x, z), ...faces.filter((d) => d > depth));
    assert.ok(Math.abs(overhead - roof) < 0.5, stop + " ceiling");
    assert.ok(Math.abs(below - bed) < 0.5, stop + " floor");
  }
  const [, x] = site.points.find(([name]) => name === "North pinnacle");
  assert.ok(Math.abs(-floor(x, -66) - 34) < 1);
  assert.ok(Math.abs(-floor(x, -110) - 40) < 1);
});

test("revised landforms leave entry, chart and special views clear of solid landmarks", () => {
  for (const id of [1, 4, 6]) {
    const site = { ...sites.find((s) => s.index === id) };
    const floor = createFloor(site);
    const collide = createLandmarks(new Scene(), site, floor, generator(911));
    const views = [
      ["Entry", ...site.spawn],
      ...site.points,
      specials[id],
      ...extraViews(site),
    ];
    for (const [label, x, d, z] of views) {
      const clearance = -d - floor(x, z);
      assert.ok(clearance > 0.5, label);
      const start = new Vector3(x, Math.max(-d, floor(x, z) + 1.12), z);
      const position = start.clone();
      collide(position);
      assert.ok(start.distanceTo(position) < 0.001, label);
    }
  }
});

test("Hin Daeng's northern cut descends between shelves and its western ledge has an underside", () => {
  const site = sites.find((s) => s.index === 4);
  const floor = createFloor(site);
  assert.ok(floor(-3, -24) < floor(2, -24) - 5);
  assert.ok(floor(0, -52) < -50);
  const scene = new Scene();
  const collide = createLandmarks(scene, site, floor, generator(911));
  const origin = new Vector3(-31.3, -21, 8);
  const free = origin.clone();
  collide(free);
  assert.ok(origin.distanceTo(free) < 0.001);
  const roof = new Raycaster(origin, new Vector3(0, 1, 0)).intersectObjects(
    scene.children,
  );
  assert.ok(roof.some((h) => Math.abs(h.point.y + 17.5) < 0.45));
});

test("The sandy crossing at Tachai and the anemones on the Sail Rock rim remain distinct", () => {
  const floor = createFloor(sites.find((s) => s.index === 2));
  assert.ok(!floor.rock(1, -4));
  const site = sites.find((s) => s.index === 7);
  const scene = new Scene();
  createLandmarks(scene, site, createFloor(site), generator(911));
  const lip = scene.userData.rockColonies.filter(
    (c) => c.speciesIndex === 5 && Math.hypot(c.p.x + 16, c.p.z + 6) < 6,
  );
  assert.equal(lip.length, 15);
  assert.ok(
    lip.every(
      (c) =>
        Math.abs(c.p.y + 6) < 0.5 && Math.hypot(c.p.x + 16, c.p.z + 6) > 1.75,
    ),
  );
});

test("Sattakut's steel aligns to the three study depths and the aft hatch connects to the passage", () => {
  const site = sites.find((s) => s.index === 11);
  const scene = new Scene();
  const collide = createLandmarks(scene, site, createFloor(site), generator(911));
  const hull = scene.children.find(
    (mesh) => mesh.geometry === scene.userData.landmarkGeometry,
  );
  const down = new Vector3(0, -1, 0);
  // Compare the surfaces sampled in the 2014 paper, not the camera pins.
  for (const [x, z, depth] of [
    [-1.1, 0, 18],
    [-1.42, 18.6, 22],
    [0, 23, 25],
  ]) {
    const ray = new Raycaster(new Vector3(x, 0, z), down);
    const [hit] = ray.intersectObject(hull);
    assert.ok(Math.abs(hit.distance - depth) < 0.1, `surface at ${depth} m`);
  }
  function clear(x, depth, z) {
    const p = new Vector3(x, -depth, z);
    const start = p.clone();
    collide(p);
    assert.ok(p.distanceTo(start) < 1e-5, `blocked at ${start.toArray()}`);
  }
  const [, x, depth, z] = extraViews(site)[2];
  clear(...site.points[3].slice(1));
  for (let s = z; s >= 14; s -= 0.2) clear(x, depth, s);
  for (let d = depth; d < 26; d += 0.2) clear(x, d, 14);
  for (let s = 14; s >= 3; s -= 0.2) clear(x, 26, s);
  // The decorated port-side foot stays outside the collision batch. A
  // diver's mask can inspect the branches without contacting a solid wall.
  const fittings = scene.children.find(
    (m) => m !== hull && m.material === hull.material,
  );
  const probe = new Vector3(-0.91, -24.32, 19.32);
  const vertex = new Vector3();
  function near(mesh) {
    const { position } = mesh.geometry.attributes;
    for (let i = 0; i < position.count; i++)
      if (vertex.fromBufferAttribute(position, i).distanceTo(probe) < 0.25)
        return true;
    return false;
  }
  assert.ok(near(fittings) && !near(hull));
  clear(probe.x, -probe.y, probe.z);
});

test("Hin Pee Wee rises across the sandy gap beyond Sattakut's bow", () => {
  const site = sites.find((s) => s.index === 11);
  const floor = createFloor(site);
  const [, x, stop, z] = site.points[4];
  assert.ok(x < 0 && z < -24.5);
  assert.ok(Math.abs(Math.hypot(x, z + 24.5) - 30) < 2);
  assert.ok(-floor(x, z) > stop + 0.71 && -floor(x, z) < 9);
  assert.ok(-floor(-25, -57) > 18 && -floor(-25, -57) < 22);
  assert.ok(-floor(10, -37) > 27);
  assert.ok(-floor(-18, -65) < 15 && -floor(-5, -68) < 16);
  assert.equal(floor(0, 4), -site.maxDepth);
});
