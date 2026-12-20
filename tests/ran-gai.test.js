import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix4, Raycaster, Scene, Vector3 } from "three";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createExtras } from "../src/marine/extras.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createCoast } from "../src/environment/coast.js";
import { harbor } from "../src/environment/ocean.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { extraViews, specials } from "../src/sites/views.js";

const site = sites.find((s) => s.index === 42);
const floor = createFloor(site);
const scene = new Scene();
const collide = createLandmarks(scene, site, floor, generator(911));
const [rock] = scene.children;
const point = ([x, depth, z]) => new Vector3(x, -depth, z);
const heart = point(specials[site.index].slice(1));

test("the Ran islands match ESI sheet 80 land areas and carry visible cliff meshes", () => {
  for (const [index, target] of [
    [41, 24000],
    [42, 16000],
  ]) {
    const current = { ...sites.find((s) => s.index === index) };
    const terrain = index === 42 ? floor : createFloor(current);
    const coast = new Scene();
    current.dock = harbor(current, terrain);
    createCoast(coast, current, terrain);
    const vertices =
      coast.getObjectByName("Sea cliffs").geometry.attributes.position;
    // The coast mesh projects seaward and rises above the collision floor.
    // Check coverage over dry cells separately from the footprint estimate.
    const cell = (x, z) => Math.floor(x / 4) * 1024 + Math.floor(z / 4);
    const visible = new Set();
    for (let i = 0; i < vertices.count; i++) {
      if (vertices.getY(i) <= 0) continue;
      visible.add(
        cell(
          vertices.getX(i) + current.dock[0],
          vertices.getZ(i) + current.dock[1],
        ),
      );
    }
    let area = 0;
    let rendered = 0;
    const r = current.radius;
    for (let x = -r; x <= r; x += 0.5) {
      for (let z = -r; z <= r; z += 0.5) {
        if (terrain(x, z) <= 0) continue;
        area += 0.25;
        if (visible.has(cell(x, z))) rendered += 0.25;
        assert.ok(Math.hypot(x, z) < r - 4, "space to round the cape");
      }
    }
    assert.ok(
      Math.abs(area - target) < 0.03 * target,
      current.name + " " + area,
    );
    assert.ok(rendered > area * 0.98, current.name + " cliff mesh");
    for (const [label, x, d, z] of [
      ["Entry", ...current.spawn],
      ...current.points,
      specials[index],
    ])
      assert.ok(-terrain(x, z) - d > 1, label);
  }
});

function clear(position) {
  const probe = position.clone();
  collide(probe);
  assert.ok(probe.equals(position), "Rock at " + position.toArray());
  const { x, y, z } = position;
  assert.ok(y > floor(x, z) + 0.68, "Seabed at " + position.toArray());
}

test("Ran Gai entry and chart views leave room for a diver", () => {
  clear(point(site.spawn));
  clear(heart);
  for (const [, x, depth, z] of [...site.points, ...extraViews(site)]) {
    clear(point([x, depth, z]));
  }
});

// Probe every 10 cm along each route, including transitions between chambers.
const routes = {
  "lower mouth to northern window": [
    [0, 19.9, 17],
    [0, 19, 7],
    [0, 16.5, 0.6],
    [1.4, 13, -8],
    [2, 9.8, -15],
  ],
  "eastern passage": [
    [0, 16.5, 0.6],
    [1.2, 16.4, 0],
    [8, 13, -2.6],
    [15, 10, -6],
  ],
  "western shaft": [
    [0, 16.5, 0.6],
    [-2, 16, 2],
    [-6, 13.9, 5.2],
    [-6.9, 6, 6],
  ],
  "heart opening": [
    [0, 17, 0],
    [0, 6, 0],
  ],
  "Light Cave skylight": [
    [8, 13, -2.6],
    [8.85, 6, -3.5],
  ],
};

test("the Light Cave school and residents occupy a separate vault from the heart", () => {
  const life = new Scene();
  const marine = createMarineLife(life, site, floor);
  const extras = createExtras(life, site, floor);
  const camera = { position: point([5.6, 14.1, -1.82]) };
  const vault = point([8.3, 12.7, -2.7]);
  const matrix = new Matrix4();
  const p = new Vector3();
  for (const t of [0, 4, 11, 18, 23]) {
    marine(t, camera);
    extras(t, camera);
    const counts = new Map();
    for (const mesh of life.children) {
      if (!mesh.isInstancedMesh || !mesh.visible) continue;
      if (
        ![
          "Yellowstripe scad",
          "Red lionfish",
          "Wiebel’s butterflyfish",
        ].includes(mesh.name)
      )
        continue;
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        p.setFromMatrixPosition(matrix);
        if (p.distanceToSquared(heart) < 3 ** 2)
          assert.fail(mesh.name + " reached the heart view");
        if (p.distanceToSquared(vault) > 3.8 ** 2) continue;
        counts.set(mesh.name, (counts.get(mesh.name) ?? 0) + 1);
        if (mesh.name !== "Yellowstripe scad") clear(p);
      }
    }
    assert.equal(counts.get("Yellowstripe scad"), 320);
    assert.equal(counts.get("Wiebel’s butterflyfish"), 2);
    assert.equal(counts.get("Red lionfish"), 1);
  }
});

for (const [name, route] of Object.entries(routes)) {
  test("Ran Gai diver can swim through the " + name, () => {
    let start = point(route[0]);
    for (const coords of route.slice(1)) {
      const end = point(coords);
      const steps = Math.ceil(start.distanceTo(end) / 0.1);
      for (let i = 0; i <= steps; i++) {
        clear(start.clone().lerp(end, i / steps));
      }
      start = end;
    }
  });
}

test("the heart view sees daylight through both lobes and the tapered tip, with solid limestone around them", () => {
  // Sight lines from the actual chart camera through the plane of the lip.
  function ray(x, z) {
    const direction = new Vector3(x, -10.55, z).sub(heart).normalize();
    return new Raycaster(heart, direction);
  }
  for (const [x, z] of [
    [-1.8, 2.6],
    [1.8, 2.6],
    [0, 0],
    [0, -1.9],
  ]) {
    assert.equal(
      ray(x, z).intersectObject(rock).length,
      0,
      "Blocked skylight at " + [x, z],
    );
  }
  for (const [x, z] of [
    [0, 2.8],
    [-4, 0],
    [4, 0],
    [-2, -2],
    [2, -2],
    [0, -3.8],
  ]) {
    const beam = ray(x, z);
    const [hit] = beam.intersectObject(rock);
    assert.ok(hit, "Missing limestone at " + [x, z]);
    const near = hit.point.clone().addScaledVector(beam.ray.direction, -0.1);
    const probe = near.clone();
    collide(probe);
    assert.ok(
      near.distanceTo(probe) > 0.2,
      "Diver could clip the lip at " + [x, z],
    );
  }
});

import { siteRosters } from "../src/sites/site-inventory.js";
test("the exterior ridge leaves a canyon beside the Ran Gai anemone garden", () => {
  const bottom = floor(22, 7);
  assert.ok(bottom < -13 && floor(16, 7) - bottom > 5);
  assert.ok(floor(28, 7) - bottom > 2.5);
});
test("both Ran scenes include the hard corals recorded by the Pathew survey", () => {
  for (const id of [41, 42]) {
    const names = siteRosters[id][2];
    assert.ok(names.includes("Porites lutea"));
    assert.ok(names.includes("Pocillopora damicornis"));
    assert.ok(names.some((s) => s.startsWith("Acropora ")));
  }
});

test("Ran Ped keeps a submerged route through the arch and separate southeast apron", () => {
  const site = sites.find((s) => s.index === 41);
  const bed = createFloor(site),
    reef = new Scene();
  const resolve = createLandmarks(reef, site, bed, generator(911));
  for (let x = -40; x < 15; x += 0.25) {
    assert.ok(bed(x, -7) < -4);
    const probe = new Vector3(x, -2, -7);
    resolve(probe);
    assert.ok(probe.distanceTo(new Vector3(x, -2, -7)) < 0.001);
  }
  assert.ok(bed(55, 55) < -27);
  assert.ok(specials[41][1] < 0);
  assert.equal(extraViews(site)[2][0], "Black coral thicket");
});
