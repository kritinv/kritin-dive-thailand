import assert from "node:assert/strict";
import { test } from "node:test";
import { Raycaster, Scene, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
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
};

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
