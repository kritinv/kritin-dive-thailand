import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createSurge } from "../src/divers/surge.js";
import { createBubbles } from "../src/divers/breathing.js";
import { createDivers } from "../src/divers/divers.js";
import {
  cruiseClock,
  formSchool,
  scatter,
  steerSchool,
} from "../src/marine/fish/schooling.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createExtras } from "../src/marine/extras.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { wreckViews } from "../src/sites/views.js";
import { defaults } from "../src/controls/conditions.js";

const smallSchool = () =>
  formSchool(
    [0.2, 1.7, 2.8].map((phase, i) => ({
      phase,
      size: 0.14,
      along: i * 0.1,
      side: 0,
      up: 0,
    })),
    4,
    1.4,
    0.63,
    0.98,
    44,
    false,
  );

test("a hand sweep startles nearby fish, disperses, then the shoal recovers", () => {
  const scene = new T.Scene(),
    swirl = createSurge(scene),
    origin = new T.Vector3(0, -8, 0),
    current = new T.Vector3(0.12, 0, 0);
  const g = smallSchool(),
    pulse = scene.userData.pulse;
  swirl.push(0, origin, 0, 0);
  for (let i = 0; i < 60; i++) {
    const time = i / 60;
    swirl.update(time, current);
    const dt = steerSchool(g, time, 3);
    scatter(g.fish[0], 0.24, -8, -2.55, 1, 0, pulse, dt);
    scatter(g.fish[1], -0.24, -8, -2.55, 1, 0, pulse, dt);
    scatter(g.fish[2], 0, -8, 3, 1, 0, pulse, dt);
  }
  assert.ok(g.fish[0].scatterSide > 0.1 && g.fish[1].scatterSide < -0.1);
  assert.equal(g.fish[2].scatterSide, 0);
  for (let i = 60; i < 420; i++) {
    swirl.update(i / 60, current);
    steerSchool(g, i / 60, 3);
  }
  assert.ok(g.fish.every((f) => Math.abs(f.scatterSide) < 0.002));
  assert.equal(pulse.stroke, 0);
  assert.equal(pulse.power, 0);
});

test("feeding speed changes without reversing, ribbon sections stay linked", () => {
  const group = smallSchool(),
    ribbon = smallSchool();
  ribbon.ribbon = true;
  let slow = 1,
    fast = 0,
    previous = 0;
  for (let i = 0; i < 1800; i++) {
    const time = i / 30;
    const travel = cruiseClock(group, time, true);
    assert.ok(travel >= previous && travel - previous <= 0.046);
    previous = travel;
    slow = Math.min(slow, group.rate);
    fast = Math.max(fast, group.rate);
    assert.equal(cruiseClock(ribbon, time, false), time);
  }
  assert.ok(slow < 0.5 && fast > 1.08);
});

test("first-person regulator bubbles enter from beneath the frame at several fields of view", () => {
  for (const fov of [22, 58, 70]) {
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(fov, 1.33, 0.04, 650);
    camera.position.set(0, -12, 0);
    camera.updateMatrixWorld();
    const bubble = createBubbles(scene, [{ mesh: { visible: false } }]);
    const cloud = scene.getObjectByName("Regulator bubbles").geometry;
    const current = new T.Vector3();
    let born = false,
      entered = false;
    for (let i = 0; i < 140; i++) {
      bubble(2.5 + i / 120, current, camera);
      if (!cloud.drawRange.count) continue;
      const p = new T.Vector3()
        .fromBufferAttribute(cloud.attributes.position, 0)
        .project(camera);
      if (!born) {
        assert.ok(p.y < -1);
        born = true;
      }
      if (p.y >= -1 && p.y < 0) entered = true;
    }
    assert.ok(born && entered);
  }
});

test("Hardeep has clear viewpoints, hull growth, sheltered groupers, one lionfish and a ray", () => {
  const site = { ...sites.find((s) => s.index === 40) };
  const scene = new T.Scene(),
    floor = createFloor(site);
  const collide = createLandmarks(scene, site, floor, generator(911));
  const marine = createMarineLife(scene, site, floor);
  const extras = createExtras(scene, site, floor);
  const rig = createDivers(scene, site, floor, collide);
  const camera = new T.PerspectiveCamera(58, 1.6, 0.04, 650);
  const conditions = defaults(site);
  assert.equal(conditions.visibility, 8);
  assert.equal(conditions.fish, 100);
  assert.equal(scene.getObjectByName("Red lionfish").count, 1);
  assert.equal(scene.getObjectByName("Bluespotted ribbontail ray").count, 1);
  assert.ok(
    scene.children
      .filter((o) => o.userData.hullGrowth)
      .reduce((n, o) => n + o.count, 0) > 6000,
  );
  assert.equal(wreckViews.length, 3);
  for (const [name, x, depth, z] of wreckViews) {
    const p = new T.Vector3(x, -depth, z),
      q = p.clone();
    collide(q);
    assert.ok(q.distanceTo(p) < 1e-4 && p.y > floor(x, z) + 1, name);
  }
  assert.ok(wreckViews[1][3] + 2.4 - 34 >= 100);
  camera.position.set(1, -21.5, -17);
  camera.rotation.y = -Math.PI;
  camera.updateMatrixWorld();
  marine(1.2, camera);
  extras(1.2, camera);
  const fish = scene.children.filter(
    (o) => o.name === "Brown-marbled grouper" && o.visible,
  );
  assert.ok(
    fish.some((o) => {
      const m = new T.Matrix4();
      o.getMatrixAt(0, m);
      const p = new T.Vector3().setFromMatrixPosition(m);
      return p.distanceTo(camera.position) < 5 && p.z > camera.position.z;
    }),
  );
  rig(0, camera.position, 0, 0, 0, true, null, new T.Vector3(), camera);
  const scale = scene.getObjectByName("Player").scale.z;
  assert.ok(
    Math.abs(scale * (0.123 + 0.763 + 0.42 + 0.395 + 0.055) - 1.65) < 0.0001,
  );
});

import { createSilt } from "../src/divers/silt.js";

test("fins raise silt near a soft bottom and the plume disperses", () => {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(),
    current = new T.Vector3(0.1, 0, 0);
  const update = createSilt(scene, () => -15);
  const diver = new T.Vector3(0, -14, 0);
  camera.position.copy(diver);
  const swimmer = {
    pitch: 0,
    heading: 0,
    stroke: { phase: 0, lift: 0, forward: 1, side: 0 },
  };
  const points = scene.getObjectByName("Disturbed sediment");
  update(0.1, diver, swimmer, current, camera);
  assert.ok(points.visible && points.geometry.drawRange.count > 0);
  diver.y = -6;
  for (let i = 2; i < 85; i++) update(i * 0.1, diver, swimmer, current, camera);
  assert.equal(points.geometry.drawRange.count, 0);
});
